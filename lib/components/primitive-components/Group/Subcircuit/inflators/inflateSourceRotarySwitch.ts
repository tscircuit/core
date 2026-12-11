import type {
  SimulationSwitch,
  SourceComponentBase,
  SourcePort,
} from "circuit-json"
import { RotarySwitch } from "lib/components/normal-components/RotarySwitch"
import type { InflatorContext } from "../InflatorFn"
import { getInflatedPcbPlacement } from "./getInflatedPcbPlacement"
import { inflateFootprintComponent } from "./inflateFootprintComponent"

type InflatedRotarySwitchElement = SourceComponentBase & {
  poles?: number
  positions?: number
}

type InflatedRotarySimulationSwitch = SimulationSwitch & {
  selected_position?: number
}

export function inflateSourceRotarySwitch(
  sourceElm: InflatedRotarySwitchElement,
  inflatorContext: InflatorContext,
): void {
  const { injectionDb, subcircuit, groupsMap } = inflatorContext

  const pcbElm = injectionDb.pcb_component.getWhere({
    source_component_id: sourceElm.source_component_id,
  })

  const { pcbX, pcbY } = getInflatedPcbPlacement({
    pcbComponent: pcbElm,
    sourceGroupId: sourceElm.source_group_id,
    inflatorContext,
  })

  const sourcePorts: SourcePort[] = injectionDb.source_port.list({
    source_component_id: sourceElm.source_component_id,
  })

  const pinLabels: Record<string, string[]> = {}
  const noConnect: string[] = []
  let electricalPortCount = 0

  for (const sourcePort of sourcePorts) {
    const isMountPort =
      sourcePort.pin_number === undefined &&
      (sourcePort.name?.toUpperCase() === "MP" ||
        sourcePort.port_hints?.some((hint) => hint.toUpperCase() === "MP"))
    if (!isMountPort) {
      electricalPortCount++
    }
    if (sourcePort.do_not_connect && sourcePort.name) {
      noConnect.push(sourcePort.name)
    }
    if (sourcePort.pin_number === undefined || sourcePort.pin_number === null) {
      continue
    }
    const labels = Array.from(
      new Set(
        [sourcePort.name, ...(sourcePort.port_hints ?? [])].filter(
          (label): label is string =>
            typeof label === "string" &&
            label.length > 0 &&
            !/^(pin)?\d+$/i.test(label),
        ),
      ),
    )
    if (labels.length > 0) {
      pinLabels[`pin${sourcePort.pin_number}`] = labels
    }
  }

  const poles =
    typeof sourceElm.poles === "number" && sourceElm.poles >= 1
      ? sourceElm.poles
      : 1
  const inferredPositions =
    electricalPortCount >= poles * 3
      ? Math.floor(electricalPortCount / poles) - 1
      : 2
  const positions =
    typeof sourceElm.positions === "number" && sourceElm.positions >= 2
      ? sourceElm.positions
      : inferredPositions

  const simSwitch: InflatedRotarySimulationSwitch | null =
    injectionDb.simulation_switch.getWhere({
      source_component_id: sourceElm.source_component_id,
    })

  const rotarySwitch = new RotarySwitch({
    name: sourceElm.name,
    displayName: sourceElm.display_name,
    poles,
    positions,
    manufacturerPartNumber: sourceElm.manufacturer_part_number,
    supplierPartNumbers: sourceElm.supplier_part_numbers,
    pinLabels: Object.keys(pinLabels).length > 0 ? pinLabels : undefined,
    noConnect: noConnect.length > 0 ? noConnect : undefined,
    simPosition: simSwitch?.selected_position,
    simCloseAt: simSwitch?.closes_at,
    simOpenAt: simSwitch?.opens_at,
    simStartClosed: simSwitch?.starts_closed,
    simSwitchFrequency: simSwitch?.switching_frequency,
    layer: pcbElm?.layer,
    pcbX,
    pcbY,
    pcbRotation: pcbElm?.rotation,
    doNotPlace: pcbElm?.do_not_place,
    obstructsWithinBounds: pcbElm?.obstructs_within_bounds,
  })

  if (pcbElm) {
    const footprint = inflateFootprintComponent(pcbElm, {
      ...inflatorContext,
      normalComponent: rotarySwitch,
    })
    if (footprint) {
      rotarySwitch.add(footprint)
    }
  }

  if (sourceElm.source_group_id && groupsMap?.has(sourceElm.source_group_id)) {
    groupsMap.get(sourceElm.source_group_id)!.add(rotarySwitch)
  } else {
    subcircuit.add(rotarySwitch)
  }
}
