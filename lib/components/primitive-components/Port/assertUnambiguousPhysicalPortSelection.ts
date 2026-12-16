import { formatAmbiguousPinSelectionMessage } from "lib/utils/schematic/formatAmbiguousPinSelectionMessage"
import { getNumericPinLabels } from "lib/utils/schematic/resolvePinLabels"
import { getPinNumberFromPinLabelsKey } from "lib/utils/schematic/getPinNumberFromPinLabelsKey"
import type { Port } from "./Port"

const getPortPinNumber = (port: Port): number | null =>
  port._parsedProps.pinNumber ?? port._primaryPinNumber ?? null

const getPortPinName = (port: Port): string => {
  if (port.physicalPinName) return port.physicalPinName
  const pinNumber = getPortPinNumber(port)
  if (pinNumber !== null) return `pin${pinNumber}`
  return port.name
}

const getDeclaredPinLabelsByPinNumber = (
  parent: any,
  cache: Map<any, Map<number, string[]>>,
): Map<number, string[]> => {
  const cachedLabels = cache.get(parent)
  if (cachedLabels) return cachedLabels

  const labelsByPinNumber = new Map<number, string[]>()
  const rawPinLabels = parent?._parsedProps?.pinLabels
  if (rawPinLabels) {
    const normalizedPinLabels = Array.isArray(rawPinLabels)
      ? Object.fromEntries(
          rawPinLabels.map((label: string, labelIndex: number) => [
            `pin${labelIndex + 1}`,
            label,
          ]),
        )
      : rawPinLabels
    for (const [pinKey, labelOrLabels] of Object.entries(
      getNumericPinLabels(normalizedPinLabels),
    )) {
      const pinNumber = getPinNumberFromPinLabelsKey(pinKey)
      if (pinNumber === null) continue
      labelsByPinNumber.set(
        pinNumber,
        typeof labelOrLabels === "string"
          ? [labelOrLabels]
          : [...labelOrLabels],
      )
    }
  }
  cache.set(parent, labelsByPinNumber)
  return labelsByPinNumber
}

/**
 * A shared signal label is not a unique physical package pin or logical pin.
 * Collapsed split pads of one logical pin are not ambiguous with each other,
 * and neither are ports that are internally connected unless the shared alias
 * comes from duplicate explicit pinLabels.
 */
export function assertUnambiguousPhysicalPortSelection(
  ports: Port[],
  selector: string,
): void {
  if (ports.length < 2) return

  const distinctPins: Array<{
    port: Port
    parent: ReturnType<Port["getParentNormalComponent"]>
    pinNumber: number | null
    pinName: string
    isPhysicalPin: boolean
  }> = []
  for (const port of ports) {
    const parent = port.getParentNormalComponent()
    const pinNumber = getPortPinNumber(port)
    const pinName = getPortPinName(port)
    const isSameLogicalPin = distinctPins.some(
      (entry) =>
        entry.parent === parent &&
        entry.pinNumber === pinNumber &&
        entry.pinName === pinName,
    )
    if (!isSameLogicalPin) {
      distinctPins.push({
        port,
        parent,
        pinNumber,
        pinName,
        isPhysicalPin: Boolean(port.physicalPinName),
      })
    }
  }
  if (distinctPins.length < 2) return

  const parent = distinctPins[0].parent
  const sameParent = distinctPins.every((pin) => pin.parent === parent)
  const parentInternallyConnectedGroups: Port[][] =
    sameParent &&
    parent &&
    typeof parent._getInternallyConnectedPins === "function"
      ? parent._getInternallyConnectedPins()
      : []
  const portsAreInternallyConnected =
    sameParent &&
    parentInternallyConnectedGroups.some((group: Port[]) =>
      distinctPins.every((pin) => group.includes(pin.port)),
    )

  const declaredLabelsCache = new Map<any, Map<number, string[]>>()
  const labelPinCounts = new Map<string, number>()
  for (const pin of distinctPins) {
    if (pin.pinNumber === null) continue
    const declaredLabels = getDeclaredPinLabelsByPinNumber(
      pin.parent,
      declaredLabelsCache,
    ).get(pin.pinNumber)
    for (const label of new Set(declaredLabels ?? [])) {
      labelPinCounts.set(label, (labelPinCounts.get(label) ?? 0) + 1)
    }
  }
  const hasSharedDeclaredPinLabel = [...labelPinCounts.values()].some(
    (count) => count > 1,
  )
  if (portsAreInternallyConnected && !hasSharedDeclaredPinLabel) return

  const hasPhysicalPinName = distinctPins.some((pin) => pin.isPhysicalPin)
  const hasNumericPinName = distinctPins.some((pin) => !pin.isPhysicalPin)
  const names = distinctPins.map(({ parent, pinName }) => {
    const componentName = parent?.name ?? "unnamed component"
    return `${componentName}.${pinName}`
  })
  throw new Error(
    formatAmbiguousPinSelectionMessage({
      referenceKind: "port",
      reference: selector,
      suggestedPinNames: names,
      hint: !hasPhysicalPinName
        ? "pin_number"
        : hasNumericPinName
          ? "pin_number_or_physical_ball_name"
          : "physical_ball_name",
    }),
  )
}
