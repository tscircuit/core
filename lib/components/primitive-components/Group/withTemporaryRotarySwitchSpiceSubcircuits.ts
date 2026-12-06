import { cju } from "@tscircuit/circuit-json-util"
import type {
  AnyCircuitElement,
  SimulationSwitch,
  SourceComponentBase,
  SourcePort,
} from "circuit-json"

type SourcePortId = SourcePort["source_port_id"]

type RotarySwitchComponentRecord = SourceComponentBase & {
  poles?: number
  positions?: number
}

type RotarySimulationSwitchRecord = SimulationSwitch & {
  selected_position?: number
}

export function withTemporaryRotarySwitchSpiceSubcircuits(
  circuitJson: AnyCircuitElement[],
): AnyCircuitElement[] {
  const db = cju(circuitJson)
  const sourceComponents: RotarySwitchComponentRecord[] =
    db.source_component.list()
  const rotarySwitches = sourceComponents.filter(
    (comp) => comp.ftype === "simple_rotary_switch",
  )
  if (rotarySwitches.length === 0) return circuitJson

  const existingSpiceSubcircuits = db.simulation_spice_subcircuit.list()
  const subcircuitComponentIds = new Set(
    existingSpiceSubcircuits.map((sub) => sub.source_component_id),
  )
  const unhandledRotarySwitches = rotarySwitches.filter(
    (comp) => !subcircuitComponentIds.has(comp.source_component_id),
  )
  if (unhandledRotarySwitches.length === 0) return circuitJson

  const cloned = structuredClone(circuitJson)
  const clonedDb = cju(cloned)

  for (const rotary of unhandledRotarySwitches) {
    const componentPorts = clonedDb.source_port.list({
      source_component_id: rotary.source_component_id,
    })
    const poles =
      typeof rotary.poles === "number" && rotary.poles >= 1 ? rotary.poles : 1
    const positions =
      typeof rotary.positions === "number" && rotary.positions >= 2
        ? rotary.positions
        : 0
    if (positions < 2) continue

    const simSwitch: RotarySimulationSwitchRecord | null =
      clonedDb.simulation_switch.getWhere({
        source_component_id: rotary.source_component_id,
      })
    const rawPosition = simSwitch?.selected_position ?? 1
    const selectedPosition = Math.min(
      positions,
      Math.max(1, Math.round(rawPosition)),
    )

    const pinMap: Record<string, SourcePortId> = {}
    const pinTokens: string[] = []
    const resistorLines: string[] = []

    for (let pole = 1; pole <= poles; pole++) {
      const commonPinNumber = poles * positions + pole
      const commonPort = componentPorts.find(
        (port) => port.pin_number === commonPinNumber,
      )
      if (!commonPort) continue
      const commonToken = `PIN_${commonPinNumber}`
      pinMap[commonToken] = commonPort.source_port_id
      pinTokens.push(commonToken)

      for (let pos = 1; pos <= positions; pos++) {
        const throwPinNumber = (pole - 1) * positions + pos
        const throwPort = componentPorts.find(
          (port) => port.pin_number === throwPinNumber,
        )
        if (!throwPort) continue
        const throwToken = `PIN_${throwPinNumber}`
        pinMap[throwToken] = throwPort.source_port_id
        pinTokens.push(throwToken)
        const resistanceOhms = pos === selectedPosition ? "0.001" : "1e9"
        resistorLines.push(
          `RP${pole}T${pos} ${commonToken} ${throwToken} ${resistanceOhms}`,
        )
      }
    }

    if (resistorLines.length === 0) continue

    const safeSubcktId = rotary.source_component_id.replace(
      /[^A-Za-z0-9_]/g,
      "_",
    )
    const modelName = `ROTARY_${safeSubcktId}`
    const subcircuitSource = [
      `.SUBCKT ${modelName} ${pinTokens.join(" ")}`,
      ...resistorLines,
      `.ENDS ${modelName}`,
    ].join("\n")

    clonedDb.simulation_spice_subcircuit.insert({
      source_component_id: rotary.source_component_id,
      subcircuit_source: subcircuitSource,
      spice_pin_to_source_port_map: pinMap,
    })
  }

  return cloned
}
