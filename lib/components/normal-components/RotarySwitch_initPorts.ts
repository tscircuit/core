import { isValidElement } from "react"
import { canMergePortDefinitions } from "../base-components/NormalComponent/utils/canMergePortDefinitions"
import { inferInternallyConnectedPinNamesFromPorts } from "../base-components/NormalComponent/utils/inferInternallyConnectedPinNamesFromPorts"
import { Port } from "../primitive-components/Port"
import type { RotarySwitch } from "./RotarySwitch"
import { getRotarySwitchPortSpecs } from "./get-rotary-switch-port-specs"

export function RotarySwitch_initPorts(rotarySwitch: RotarySwitch): void {
  const hasPendingReactSymbol =
    isValidElement(rotarySwitch.props.symbol) &&
    !rotarySwitch.children.some((child) => child.componentName === "Symbol")
  if (hasPendingReactSymbol) return

  rotarySwitch._inferredInternallyConnectedPinNames = []

  const poles = rotarySwitch._parsedProps.poles ?? 1
  const positions = rotarySwitch._parsedProps.positions
  const portSpecs = getRotarySwitchPortSpecs({ poles, positions })
  const resolvedPinLabels = rotarySwitch._resolvePinLabels()
  const existingChildPorts = rotarySwitch._getAllPortsFromChildren()
  const hasCustomSymbolPorts = existingChildPorts.some(
    (port) => port._getSymbolAncestor() !== null,
  )
  const portsToCreate: Port[] = []

  for (const spec of portSpecs) {
    const { pinNumber } = spec
    const rawUserLabel = resolvedPinLabels?.[`pin${pinNumber}`]
    const labelList =
      rawUserLabel === undefined
        ? []
        : Array.isArray(rawUserLabel)
          ? [...rawUserLabel]
          : [rawUserLabel]
    const physicalPinName = rotarySwitch._getPhysicalPinName(pinNumber)
    const primaryName =
      physicalPinName ??
      (labelList.length > 0 ? labelList[0]! : spec.defaultName)
    const mergedAliases = Array.from(
      new Set([
        ...(physicalPinName ? labelList : labelList.slice(1)),
        ...spec.aliases,
      ]),
    ).filter((alias) => alias !== primaryName)

    const existingPort =
      existingChildPorts.find(
        (port) => port._parsedProps.pinNumber === pinNumber,
      ) ??
      existingChildPorts.find((port) =>
        port
          .getNameAndAliases()
          .some(
            (alias) => spec.aliases.includes(alias) || alias === primaryName,
          ),
      )

    if (existingPort) {
      for (const alias of [primaryName, ...mergedAliases]) {
        if (!existingPort.getNameAndAliases().includes(alias)) {
          existingPort.externallyAddedAliases.push(alias)
        }
      }
      existingPort.physicalPinName = physicalPinName
    } else if (!hasCustomSymbolPorts) {
      const createdPort = new Port(
        {
          pinNumber,
          name: primaryName,
          aliases: mergedAliases,
        },
        {
          originDescription: `rotarySwitch:pin${pinNumber}`,
        },
      )
      createdPort.physicalPinName = physicalPinName
      portsToCreate.push(createdPort)
    }
  }

  const portsFromFootprint = rotarySwitch.getPortsFromFootprint({
    allowImplicitPinNumbers:
      !rotarySwitch._parsedProps.pinLabels && !rotarySwitch._hasMountPort(),
    collectInferredInternallyConnectedPins: true,
  })
  const candidatePorts = [...existingChildPorts, ...portsToCreate]

  if (
    rotarySwitch._hasMountPort() &&
    !candidatePorts.some(
      (port) =>
        port._parsedProps.pinNumber === undefined &&
        port.getNameAndAliases().some((alias) => alias.toUpperCase() === "MP"),
    )
  ) {
    const mountPort = new Port(
      {
        name: "MP",
        aliases: ["MP"],
      },
      {
        originDescription: "rotarySwitch:MP",
      },
    )
    portsToCreate.push(mountPort)
    candidatePorts.push(mountPort)
  }

  for (const footprintPort of portsFromFootprint) {
    if (!footprintPort._isPrimaryPort) {
      const alreadyPresent = candidatePorts.some(
        (existing) =>
          !existing._isPrimaryPort &&
          existing.props.name === footprintPort.props.name,
      )
      if (!alreadyPresent) {
        portsToCreate.push(footprintPort)
        candidatePorts.push(footprintPort)
      }
      continue
    }

    const matchingPort = candidatePorts.find((existing) =>
      canMergePortDefinitions(existing, footprintPort),
    )
    if (matchingPort) {
      for (const alias of footprintPort.getNameAndAliases()) {
        if (!matchingPort.getNameAndAliases().includes(alias)) {
          matchingPort.externallyAddedAliases.push(alias)
        }
      }
    } else if (!rotarySwitch._getSchematicPortArrangement()) {
      portsToCreate.push(footprintPort)
      candidatePorts.push(footprintPort)
    }
  }

  const symbol = rotarySwitch.getSchematicSymbol()
  if (symbol) {
    for (const symPort of symbol.ports) {
      const primarySymLabel = symPort.labels[0]
      const numericPin =
        primarySymLabel && /^\d+$/.test(primarySymLabel)
          ? Number(primarySymLabel)
          : null
      const matchedPort =
        (numericPin !== null
          ? candidatePorts.find(
              (port) =>
                port._isPrimaryPort &&
                port._parsedProps.pinNumber === numericPin,
            )
          : undefined) ??
        candidatePorts.find(
          (port) =>
            port._isPrimaryPort &&
            port
              .getNameAndAliases()
              .some((alias) =>
                symPort.labels.some(
                  (symLabel) => symLabel.toLowerCase() === alias.toLowerCase(),
                ),
              ),
        )
      if (matchedPort) {
        matchedPort.schematicSymbolPortDef = symPort
      }
    }
  }

  inferInternallyConnectedPinNamesFromPorts(
    Array.from(new Set(candidatePorts.filter((port) => !port.physicalPinName))),
    rotarySwitch._inferredInternallyConnectedPinNames,
  )

  if (portsToCreate.length > 0) {
    rotarySwitch.addAll(portsToCreate)
  }
}
