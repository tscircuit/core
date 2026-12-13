import type { SchematicPort } from "circuit-json"
import type { Chip } from "./Chip"

/** A projected label can share space only when it has at most one wired or annotated terminal. */
export function Chip_combineSameNamedPins(chip: Chip) {
  if (
    !chip._parsedProps.schCombineSameNamedPins ||
    !chip.schematic_component_id
  )
    return
  const db = chip.root!.db
  const ports = db.schematic_port.list({
    schematic_component_id: chip.schematic_component_id,
  })
  const bySource = new Map(ports.map((p) => [p.source_port_id, p]))
  const used = new Set(
    db.source_trace.list().flatMap((t) => t.connected_source_port_ids),
  )
  for (const note of chip.root!.selectAll("datasheetpinstate")) {
    const selector = (note.props as { pin?: string }).pin
    if (!selector?.startsWith(chip.name + ".")) continue
    const pin = selector.slice(chip.name!.length + 1)
    for (const p of ports) {
      const source = db.source_port.get(p.source_port_id)
      if (source?.name === pin || source?.port_hints?.includes(pin))
        used.add(p.source_port_id)
    }
  }
  for (const connection of db.source_component_internal_connection.list({
    source_component_id: chip.source_component_id!,
  })) {
    const groups = new Map<string, SchematicPort[]>()
    for (const id of connection.source_port_ids) {
      const p = bySource.get(id)
      if (
        !p?.display_pin_label ||
        !p.facing_direction ||
        p.pin_number === undefined
      )
        continue
      const key = JSON.stringify([p.display_pin_label, p.facing_direction])
      const group = groups.get(key) ?? []
      group.push(p)
      groups.set(key, group)
    }
    for (const group of groups.values()) {
      if (group.length < 2) continue
      const wired = group.filter((p) => used.has(p.source_port_id))
      if (wired.length > 1) continue
      const primary = wired[0] ?? group[0]!
      db.schematic_port.update(primary.schematic_port_id, {
        display_pin_number: group
          .map((p) => p.pin_number!)
          .sort((a, b) => a - b)
          .join(","),
      })
      for (const p of group)
        if (p !== primary) {
          db.schematic_port.delete(p.schematic_port_id)
          bySource.delete(p.source_port_id)
        }
    }
  }
}
