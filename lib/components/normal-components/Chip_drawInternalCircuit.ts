import { internalCircuitProps } from "@tscircuit/props"
import { createElement } from "react"
import { symbols, type SchSymbol, type TextPrimitive } from "schematic-symbols"
import type { Point, SchematicPort } from "circuit-json"
import { getBoundsForSchematic } from "../../utils/autorouting/getBoundsForSchematic"
import { createInstanceFromReactElement } from "../../fiber/create-instance-from-react-element"
import { Group } from "../primitive-components/Group"
import { Port } from "../primitive-components/Port"
import { Circuit } from "../../RootCircuit"
import type { Chip } from "./Chip"

/** Compile internal TSX in its own electrical scope. Project only schematic
 * artwork into the package so internal components never become board parts.
 * Inner and outer schematic positions are in mm, +X right and +Y up. */
export function Chip_drawInternalCircuit(chip: Chip) {
  const props = chip._parsedProps
  const definition = props.internalCircuit
  if (
    !props.schShowInternalCircuit ||
    !definition ||
    !chip.schematic_component_id
  )
    return
  const { children, schPackageOutlineStyle } = internalCircuitProps.parse(
    definition.props,
  )
  const db = chip.root!.db
  const outer = db.schematic_component.get(chip.schematic_component_id)!
  const terminals = db.schematic_port.list({
    schematic_component_id: outer.schematic_component_id,
  })
  // Expose the package terminals as ordinary ports in the inner electrical
  // scope. A trace to pin.SEL resolves without adding a component to layout.
  const boundary = new Group({ name: "pin" })
  const packagePorts = terminals.map((terminal) => {
    const source = db.source_port.get(terminal.source_port_id)!
    const port = new Port({
      name: source.name,
      pinNumber: terminal.pin_number,
      aliases: source.port_hints,
    })
    boundary.add(port)
    return { port, terminal }
  })
  const inner = new Circuit({ platform: { pcbDisabled: true } })
  inner.showSchematicComponentValues = chip.root!.showSchematicComponentValues
  const scope = createInstanceFromReactElement(
    createElement("group", { subcircuit: true }, children),
  )
  scope.add(boundary)
  inner.add(scope)
  inner.render()
  const project = () => {
    const error = inner
      .getCircuitJson()
      .find((row) => row.type.endsWith("_error"))
    if (error) {
      const reason = "message" in error ? error.message : error.type
      throw new Error(`Invalid internal circuit for ${chip.name}: ${reason}`)
    }
    const terminalByPortId = new Map(
      packagePorts.map(({ port, terminal }) => [port.source_port_id, terminal]),
    )
    const parts = inner.db.schematic_component.list()
    if (!parts.length) return
    const bounds = getBoundsForSchematic(parts)
    const dx = bounds.maxX - bounds.minX,
      dy = bounds.maxY - bounds.minY
    // Leave room around the internal parts for pin labels and package wiring.
    const scale = Math.min(
      1,
      (outer.size.width * 0.55) / Math.max(dx, 0.01),
      (outer.size.height * 0.65) / Math.max(dy, 0.01),
    )
    const offset = (p: Point): Point => ({
      x: outer.center.x + scale * (p.x - (bounds.minX + bounds.maxX) / 2),
      y: outer.center.y + scale * (p.y - (bounds.minY + bounds.maxY) / 2),
    })
    const owner = {
      schematic_component_id: outer.schematic_component_id,
      schematic_sheet_id: outer.schematic_sheet_id,
    }
    const stroke = "#242424"
    const path = (points: Point[], width = 0.023, filled = false) =>
      db.schematic_path.insert({
        ...owner,
        points,
        stroke_color: stroke,
        stroke_width: width,
        is_dashed: false,
        is_filled: filled,
        fill_color: filled ? stroke : undefined,
      })
    const label = (
      text: string,
      position: Point,
      fontSize: number,
      anchor: TextPrimitive["anchor"] = "center",
    ) =>
      db.schematic_text.insert({
        ...owner,
        text,
        position,
        font_size: fontSize,
        rotation: 0,
        anchor:
          anchor === "middle_bottom"
            ? "bottom_center"
            : anchor === "middle_top"
              ? "top_center"
              : anchor === "middle_left"
                ? "center_left"
                : anchor === "middle_right"
                  ? "center_right"
                  : anchor,
        color: stroke,
      })
    const rectangle = (center: Point, width: number, height: number) =>
      db.schematic_rect.insert({
        ...owner,
        center,
        width,
        height,
        rotation: 0,
        color: stroke,
        is_filled: false,
        is_dashed: false,
        stroke_width: 0.023,
      })
    if (schPackageOutlineStyle === "pins_only") {
      db.schematic_component.update(outer.schematic_component_id, {
        is_box_with_pins: false,
      })
      for (const port of terminals) {
        const p = port.center,
          q = innerEnd(port)
        db.schematic_line.insert({
          ...owner,
          x1: p.x,
          y1: p.y,
          x2: q.x,
          y2: q.y,
          color: stroke,
          stroke_width: 0.025,
          is_dashed: false,
        })
      }
    }
    function innerEnd(port: SchematicPort) {
      const c = port.center
      const distance = port.distance_from_component_edge ?? 0.2
      const dir = port.facing_direction
      return {
        x: c.x + (dir === "left" ? distance : dir === "right" ? -distance : 0),
        y: c.y + (dir === "up" ? -distance : dir === "down" ? distance : 0),
      }
    }
    for (const part of parts) {
      const symbol: SchSymbol | undefined = part.symbol_name
        ? symbols[part.symbol_name as keyof typeof symbols]
        : undefined
      const name = part.source_component_id
        ? inner.db.source_component.get(part.source_component_id)?.name
        : ""
      if (symbol) {
        const place = (p: Point) =>
          offset({
            x: p.x - symbol.center.x + part.center.x,
            y: p.y - symbol.center.y + part.center.y,
          })
        for (const item of symbol.primitives) {
          if (item.type === "path") {
            const points = item.points.map(place)
            if (item.closed && points[0]) points.push(points[0])
            path(points, (item.strokeWidth ?? 0.022) * scale, item.fill)
          } else if (item.type === "text") {
            const text =
              item.text === "{REF}"
                ? name
                : item.text === "{VAL}"
                  ? part.symbol_display_value
                  : item.text
            if (text)
              label(
                text,
                place(item),
                (item.fontSize ?? 0.16) * scale,
                item.anchor,
              )
          } else if (item.type === "circle")
            db.schematic_circle.insert({
              ...owner,
              center: place(item),
              radius: item.radius * scale,
              is_filled: item.fill,
              color: stroke,
              stroke_width: 0.02,
              is_dashed: false,
            })
          else
            rectangle(
              place({
                x: item.x + item.width / 2,
                y: item.y + item.height / 2,
              }),
              item.width * scale,
              item.height * scale,
            )
        }
      } else {
        rectangle(
          offset(part.center),
          part.size.width * scale,
          part.size.height * scale,
        )
        if (name) label(name, offset(part.center), 0.16 * scale)
      }
    }
    const projectedPorts = new Map(
      inner.db.schematic_port.list().map((port) => [port.source_port_id, port]),
    )
    for (const trace of inner.db.source_trace.list()) {
      const packagePins: SchematicPort[] = []
      const componentPins: SchematicPort[] = []
      for (const id of trace.connected_source_port_ids) {
        const terminal = terminalByPortId.get(id)
        const port = projectedPorts.get(id)
        if (terminal) packagePins.push(terminal)
        else if (port) componentPins.push(port)
      }
      if (!packagePins.length) {
        for (const wire of inner.db.schematic_trace.list({
          source_trace_id: trace.source_trace_id,
        }))
          for (const edge of wire.edges)
            path([offset(edge.from), offset(edge.to)])
        continue
      }
      for (const terminal of packagePins) {
        const a = innerEnd(terminal)
        const horizontal =
          terminal.facing_direction === "left" ||
          terminal.facing_direction === "right"
        for (const port of componentPins) {
          const b = offset(port.center)
          // Leave the package pin vertically before crossing its printed label.
          if (horizontal && Math.abs(b.y - a.y) < 0.14) {
            const y = a.y - 0.18
            path([a, { x: a.x, y }, { x: b.x, y }, b])
          } else {
            path([a, horizontal ? { x: b.x, y: a.y } : { x: a.x, y: b.y }, b])
          }
        }
      }
    }
  }
  if (inner.isDoneRendering()) {
    project()
    return
  }
  chip._queueAsyncEffect("render chip internal circuit", async () => {
    try {
      await inner.renderUntilSettled()
      project()
    } catch (error) {
      // Core logs rejected async effects. Keep the error in the circuit as
      // well so a datasheet can't silently publish an incomplete schematic.
      db.source_invalid_component_property_error.insert({
        source_component_id: chip.source_component_id!,
        error_type: "source_invalid_component_property_error",
        property_name: "internalCircuit",
        message: error instanceof Error ? error.message : String(error),
      })
    }
  })
}
