import type { SchematicPort } from "circuit-json"
import type { Port } from "../primitive-components/Port"
import type { Chip } from "./Chip"

type Terminal = { port: Port; schematic: SchematicPort }

/** Share a displayed pin number only when at most one terminal is in use.
 * Source ports and physical pad assignments remain distinct. */
export function Chip_combineSameNamedPins(chip: Chip) {
  if (
    !chip._parsedProps.schCombineSameNamedPins ||
    !chip.schematic_component_id
  )
    return
  const { db } = chip.root!
  for (const pins of chip._getInternallyConnectedPins()) {
    const groups: Terminal[][] = []
    for (const port of pins) {
      if (!port.schematic_port_id) continue
      const schematic = db.schematic_port.get(port.schematic_port_id)
      if (
        !schematic?.display_pin_label ||
        !schematic.facing_direction ||
        schematic.pin_number === undefined ||
        schematic.source_port_id !== port.source_port_id
      )
        continue

      const group = groups.find(
        ([first]) =>
          first.schematic.display_pin_label === schematic.display_pin_label &&
          first.schematic.facing_direction === schematic.facing_direction,
      )
      const terminal = { port, schematic }
      if (group) group.push(terminal)
      else groups.push([terminal])
    }
    for (const group of groups) {
      if (group.length < 2) continue
      const used = group.filter(
        ({ port, schematic }) =>
          schematic.is_connected || port.hasSchematicAnnotation,
      )
      if (used.length > 1) continue
      const primary = used[0] ?? group[0]!
      const sharedId = primary.schematic.schematic_port_id
      db.schematic_port.update(sharedId, {
        display_pin_number: group
          .map(({ schematic }) => schematic.pin_number!)
          .sort((a, b) => a - b)
          .join(","),
      })
      for (const { port, schematic } of group) {
        if (schematic.schematic_port_id === sharedId) continue
        port.schematic_port_id = sharedId
        if (port.schematic_stem_line_id) {
          db.schematic_line.delete(port.schematic_stem_line_id)
          port.schematic_stem_line_id = null
        }
        db.schematic_port.delete(schematic.schematic_port_id)
      }
    }
  }
}
