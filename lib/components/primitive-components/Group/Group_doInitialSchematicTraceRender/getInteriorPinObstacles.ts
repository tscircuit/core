import type { Bounds } from "@tscircuit/math-utils"
import { getBoundFromCenteredRect } from "@tscircuit/math-utils"
import type { NetLabelPlacement } from "@tscircuit/schematic-trace-solver"
import {
  computeSchematicNetLabelCenter,
  getSchematicNetLabelTextWidth,
} from "lib/utils/schematic/computeSchematicNetLabelCenter"
import { getSchematicComponentWithTextBounds } from "lib/utils/schematic/getSchematicComponentWithTextBounds"
import { Port } from "../../Port"
import type { Group } from "../Group"
import { createCanonicalSchematicNetLabelTextResolver } from "./createCanonicalSchematicNetLabelTextResolver"
import { getNetLabelTextBounds } from "./getNetLabelTextBounds"
import type { AxisDirection } from "./getSide"
import { oppositeSide } from "./oppositeSide"
import { type SchematicPortId, asSchematicPortId } from "./port-id-types"

/**
 * Obstacles for interior pin reconnection, all in schematic-world mm:
 * +X right, +Y up, points and axis-aligned rectangles in a right-handed plane.
 * Same-net and aliased pins are allowed to share their internal connection.
 */
export function getInteriorPinObstacles(args: {
  group: Group<any>
  customSymbolPortIds: Set<SchematicPortId>
  netLabelPlacements: NetLabelPlacement[]
  routedSchematicPortIds: Set<SchematicPortId>
}) {
  const {
    group,
    customSymbolPortIds,
    netLabelPlacements,
    routedSchematicPortIds,
  } = args
  const { db } = group.root!
  const resolveCanonicalNetLabelText =
    createCanonicalSchematicNetLabelTextResolver(group)
  const stemByPortId = new Map(
    group
      .selectAll<Port>("port")
      .filter((port) => port.schematic_port_id && port.schematic_stem_line_id)
      .map((port) => [
        asSchematicPortId(port.schematic_port_id!),
        db.schematic_line.get(port.schematic_stem_line_id!)!,
      ]),
  )
  const interiorPinObstaclesByPortId = new Map<SchematicPortId, Bounds[]>()
  for (const portId of customSymbolPortIds) {
    const port = db.schematic_port.get(portId)!
    const component = db.schematic_component.get(port.schematic_component_id!)!
    const bodyBounds = getBoundFromCenteredRect({
      center: component.center,
      width: component.size.width,
      height: component.size.height,
    })
    if (
      port.center.x <= bodyBounds.minX ||
      port.center.x >= bodyBounds.maxX ||
      port.center.y <= bodyBounds.minY ||
      port.center.y >= bodyBounds.maxY
    )
      continue
    const connKey = port.source_port_id
      ? db.source_port.get(port.source_port_id)?.subcircuit_connectivity_map_key
      : undefined
    const obstacles: Bounds[] = []
    for (const sibling of db.schematic_port.list({
      schematic_component_id: port.schematic_component_id,
    })) {
      if (
        sibling.schematic_port_id === portId ||
        (port.source_port_id && sibling.source_port_id === port.source_port_id)
      )
        continue
      const siblingConnKey = sibling.source_port_id
        ? db.source_port.get(sibling.source_port_id)
            ?.subcircuit_connectivity_map_key
        : undefined
      if (connKey && siblingConnKey === connKey) continue
      const stem = stemByPortId.get(
        asSchematicPortId(sibling.schematic_port_id),
      )
      // circuit-to-svg's createSvgObjectsForSchPortPinLabel puts text
      // inward of the stem by LABEL_DIST_FROM_EDGE_MM (0.1 mm). Reserve that
      // space too, so a detour cannot run through the sibling's printed name.
      const label =
        sibling.display_pin_label ??
        (sibling.source_port_id
          ? db.source_port.get(sibling.source_port_id)?.name
          : undefined)
      const labelReach = label
        ? (sibling.distance_from_component_edge ?? 0) +
          0.1 +
          getSchematicNetLabelTextWidth({
            text: label,
            font_size: sibling.display_pin_label_font_size ?? 0.18,
          })
        : 0
      const inward = {
        right: { x: -1, y: 0 },
        left: { x: 1, y: 0 },
        up: { x: 0, y: -1 },
        down: { x: 0, y: 1 },
      }[sibling.facing_direction ?? "right"]
      const labelEnd = {
        x: sibling.center.x + inward.x * labelReach,
        y: sibling.center.y + inward.y * labelReach,
      }
      const clearance = Math.max(
        0.06,
        (sibling.display_pin_label_font_size ?? 0.18) / 2,
      )
      obstacles.push({
        minX:
          Math.min(sibling.center.x, stem?.x2 ?? sibling.center.x, labelEnd.x) -
          clearance,
        maxX:
          Math.max(sibling.center.x, stem?.x2 ?? sibling.center.x, labelEnd.x) +
          clearance,
        minY:
          Math.min(sibling.center.y, stem?.y2 ?? sibling.center.y, labelEnd.y) -
          clearance,
        maxY:
          Math.max(sibling.center.y, stem?.y2 ?? sibling.center.y, labelEnd.y) +
          clearance,
      })
      for (const placement of netLabelPlacements.filter((placement) =>
        placement.pinIds.includes(sibling.schematic_port_id),
      )) {
        const text =
          placement.netLabelText ??
          (siblingConnKey
            ? resolveCanonicalNetLabelText({
                subcircuitConnectivityMapKey: siblingConnKey,
              }).name
            : undefined)
        if (!text) continue
        // Match applyNetLabelPlacements: an unrouted single-pin label snaps
        // back to the actual port; a wired or multi-pin label keeps its anchor.
        const anchor_position =
          placement.pinIds.length === 1 &&
          !routedSchematicPortIds.has(
            asSchematicPortId(sibling.schematic_port_id),
          ) &&
          !sibling.is_connected
            ? sibling.center
            : placement.anchorPoint
        const center = computeSchematicNetLabelCenter({
          anchor_position,
          anchor_side: oppositeSide(placement.orientation as AxisDirection),
          text,
        })
        obstacles.push(getNetLabelTextBounds({ center, text }))
      }
      for (const label of db.schematic_net_label.list()) {
        if (
          label.schematic_sheet_id !== sibling.schematic_sheet_id ||
          !label.anchor_position
        )
          continue
        if (
          Math.hypot(
            label.anchor_position.x - sibling.center.x,
            label.anchor_position.y - sibling.center.y,
          ) <= 1e-6
        )
          obstacles.push(
            getNetLabelTextBounds({ center: label.center, text: label.text }),
          )
      }
    }
    for (const otherComponent of db.schematic_component.list()) {
      if (
        otherComponent.schematic_component_id === port.schematic_component_id ||
        otherComponent.schematic_sheet_id !== port.schematic_sheet_id
      )
        continue
      obstacles.push(
        getSchematicComponentWithTextBounds({
          db,
          schematicComponent: otherComponent,
        }) ??
          getBoundFromCenteredRect({
            center: otherComponent.center,
            width: otherComponent.size.width,
            height: otherComponent.size.height,
          }),
      )
    }
    interiorPinObstaclesByPortId.set(portId, obstacles)
  }
  return interiorPinObstaclesByPortId
}
