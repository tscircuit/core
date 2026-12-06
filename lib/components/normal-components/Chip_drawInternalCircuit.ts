import { createElement } from "react"
import { symbols, type SchSymbol } from "schematic-symbols"
import type { Point, SchematicPort } from "circuit-json"
import { getBoundsForSchematic } from "../../utils/autorouting/getBoundsForSchematic"
import { Circuit } from "../../RootCircuit"
import type { Chip } from "./Chip"

/** Compile internal TSX in its own electrical scope. Project only schematic
 * artwork into the package so internal components never become board parts. */
export function Chip_drawInternalCircuit(chip: Chip) {
  const props = chip._parsedProps
  const definition = props.internalCircuit
  if (
    !props.schShowInternalCircuit ||
    !definition ||
    !chip.schematic_component_id
  )
    return
  const db = chip.root!.db
  const outer = db.schematic_component.get(chip.schematic_component_id)!
  const terminals = db.schematic_port.list({
    schematic_component_id: outer.schematic_component_id,
  })
  // The scoped component named "pin" makes pin.SEL, pin.GND, etc. resolvable
  // by the normal trace compiler. It is replaced by the actual package ports.
  const pins: Record<string, string[]> = {}
  for (const terminal of terminals) {
    if (terminal.pin_number === undefined) continue
    const source = db.source_port.get(terminal.source_port_id)
    pins["pin" + terminal.pin_number] =
      source?.port_hints?.filter(
        (h) =>
          h !== "pin" + terminal.pin_number &&
          h !== String(terminal.pin_number),
      ) ?? []
  }
  const inner = new Circuit({ platform: { pcbDisabled: true } })
  inner.add(
    createElement(
      "group",
      { subcircuit: true },
      createElement("chip", {
        name: "pin",
        pinLabels: pins,
        schX: -20,
        schY: 0,
      }),
      definition.props.children,
    ),
  )
  inner.render()
  const project = () => {
    const circuit = inner.getCircuitJson()
    const errors = circuit.filter((r) => r.type.endsWith("_error"))
    if (errors.length)
      throw new Error(
        "Invalid internal circuit for " +
          chip.name +
          ": " +
          JSON.stringify(errors[0]),
      )
    const boundary = inner.db.source_component
      .list()
      .find((r) => r.name === "pin")!
    const parts = inner.db.schematic_component
      .list()
      .filter((s) => s.source_component_id !== boundary.source_component_id)
    const bounds = getBoundsForSchematic(parts)
    if (!parts.length) return
    const dx = bounds.maxX - bounds.minX,
      dy = bounds.maxY - bounds.minY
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
      anchor:
        | "center"
        | "middle_left"
        | "middle_right"
        | "middle_top"
        | "middle_bottom"
        | "top_left"
        | "top_right"
        | "bottom_left"
        | "bottom_right" = "center",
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
    const rectangle = (center: Point, width: number, height: number) => {
      const x = center.x - width / 2,
        y = center.y - height / 2
      path([
        { x, y },
        { x: x + width, y },
        { x: x + width, y: y + height },
        { x, y: y + height },
        { x, y },
      ])
    }
    if (definition.props.schPackageOutlineStyle === "pins_only") {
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
          else rectangle(place(item), item.width * scale, item.height * scale)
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
    const projectedPorts = inner.db.schematic_port.list()
    for (const trace of inner.db.source_trace.list()) {
      const sources = trace.connected_source_port_ids.map((id) =>
        inner.db.source_port.get(id),
      )
      const boundaryEnd = sources.find(
        (p) => p?.source_component_id === boundary.source_component_id,
      )
      if (boundaryEnd) {
        const real = terminals.find(
          (p) => p.pin_number === boundaryEnd.pin_number,
        )
        if (!real)
          throw new Error(
            "No matching package terminal for " + boundaryEnd.name,
          )
        const a = innerEnd(real)
        for (const end of sources.filter(
          (p) => p && p.source_component_id !== boundary.source_component_id,
        )) {
          const port = projectedPorts.find(
            (p) => p.source_port_id === end!.source_port_id,
          )
          if (port) {
            const b = offset(port.center)
            const corner =
              real.facing_direction === "left" ||
              real.facing_direction === "right"
                ? { x: b.x, y: a.y }
                : { x: a.x, y: b.y }
            // Leave the package pin vertically before crossing its printed label.
            if (
              (real.facing_direction === "left" ||
                real.facing_direction === "right") &&
              Math.abs(b.y - a.y) < 0.14
            ) {
              const y = a.y - 0.18
              path([a, { x: a.x, y }, { x: b.x, y }, b])
            } else path([a, corner, b])
          }
        }
      } else {
        for (const wire of inner.db.schematic_trace.list({
          source_trace_id: trace.source_trace_id,
        }))
          for (const edge of wire.edges)
            path([offset(edge.from), offset(edge.to)])
      }
    }
  }
  if (inner.isDoneRendering()) project()
  else
    chip._queueAsyncEffect("render chip internal circuit", async () => {
      await inner.renderUntilSettled()
      project()
    })
}
