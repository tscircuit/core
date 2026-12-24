import { platedHoleProps } from "@tscircuit/props"
import { distance } from "circuit-json"
import type {
  LayerRef,
  PCBPlatedHoleInput,
  PcbHoleCircularWithRectPad,
  PcbHolePillWithRectPad,
  PcbHoleRotatedPillWithRectPad,
  PcbHoleWithPolygonPad,
  PcbPlatedHoleOval,
} from "circuit-json"
import { type Matrix, applyToPoint, decomposeTSR } from "transformation-matrix"
import { PrimitiveComponent } from "../base-components/PrimitiveComponent"
import type { Port } from "./Port"
import { selectPortForPcbPrimitive } from "./Port/selectPortForPcbPrimitive"

const transformHoleOffset = (
  transform: Matrix,
  offsetX: number,
  offsetY: number,
): { x: number; y: number } => {
  if (offsetX === 0 && offsetY === 0) {
    return { x: 0, y: 0 }
  }
  const transformed = applyToPoint(
    { ...transform, e: 0, f: 0 },
    { x: offsetX, y: offsetY },
  )
  return {
    x: Math.abs(transformed.x) < 1e-12 ? 0 : transformed.x,
    y: Math.abs(transformed.y) < 1e-12 ? 0 : transformed.y,
  }
}

export class PlatedHole extends PrimitiveComponent<typeof platedHoleProps> {
  pcb_plated_hole_id: string | null = null
  matchedPort: Port | null = null
  isPcbPrimitive = true
  _preserveSolderPaste = false

  get config() {
    return {
      componentName: "PlatedHole",
      zodProps: platedHoleProps,
    }
  }

  getAvailablePcbLayers(): LayerRef[] {
    return [...(this._getBoard()?.allLayers ?? ["top", "bottom"])]
  }

  getPcbSize(): { width: number; height: number } {
    const { _parsedProps: props } = this
    if (props.shape === "circle") {
      return { width: props.outerDiameter, height: props.outerDiameter }
    }
    if (props.shape === "oval" || props.shape === "pill") {
      return { width: props.outerWidth, height: props.outerHeight }
    }
    if (props.shape === "circular_hole_with_rect_pad") {
      return { width: props.rectPadWidth, height: props.rectPadHeight }
    }
    if (props.shape === "pill_hole_with_rect_pad") {
      return { width: props.rectPadWidth, height: props.rectPadHeight }
    }
    if (props.shape === "hole_with_polygon_pad") {
      // Calculate bounding box from pad outline
      if (!props.padOutline || props.padOutline.length === 0) {
        throw new Error(
          "padOutline is required for hole_with_polygon_pad shape",
        )
      }
      const xs = props.padOutline.map((p) => {
        if (typeof p.x === "number") return p.x
        return parseFloat(String(p.x))
      })
      const ys = props.padOutline.map((p) => {
        if (typeof p.y === "number") return p.y
        return parseFloat(String(p.y))
      })
      const minX = Math.min(...xs)
      const maxX = Math.max(...xs)
      const minY = Math.min(...ys)
      const maxY = Math.max(...ys)
      return { width: maxX - minX, height: maxY - minY }
    }
    throw new Error(
      `getPcbSize for shape "${(props as any).shape}" not implemented for ${this.componentName}`,
    )
  }

  _getPcbCircuitJsonBounds(): {
    center: { x: number; y: number }
    bounds: { left: number; top: number; right: number; bottom: number }
    width: number
    height: number
  } {
    const { db } = this.root!
    const platedHole = db.pcb_plated_hole.get(this.pcb_plated_hole_id!)!
    const size = this.getPcbSize()

    return {
      center: { x: platedHole.x, y: platedHole.y },
      bounds: {
        left: platedHole.x - size.width / 2,
        top: platedHole.y + size.height / 2,
        right: platedHole.x + size.width / 2,
        bottom: platedHole.y - size.height / 2,
      },
      width: size.width,
      height: size.height,
    }
  }

  _setPositionFromLayout(newCenter: { x: number; y: number }) {
    const { db } = this.root!
    db.pcb_plated_hole.update(this.pcb_plated_hole_id!, {
      x: newCenter.x,
      y: newCenter.y,
    })
    this.matchedPort?._setPositionFromLayout(newCenter)
  }

  doInitialPortMatching(): void {
    const parentPorts = this.getPrimitiveContainer()?.selectAll(
      "port",
    ) as Port[]

    if (!this._parsedProps.portHints) {
      return
    }

    const port = selectPortForPcbPrimitive(
      parentPorts,
      this,
      this._parsedProps.portHints,
    )
    if (!port) return

    this.matchedPort = port
    port.registerMatch(this)
  }

  doInitialPcbPrimitiveRender(): void {
    if (this.root?.pcbDisabled) return
    const { db } = this.root!
    const { _parsedProps: props } = this
    const position = this._getGlobalPcbPositionBeforeLayout()
    const pcb_component_id =
      this.parent?.pcb_component_id ??
      this.getPrimitiveContainer()?.pcb_component_id!
    const subcircuit = this.getSubcircuit()
    const shouldCreateSolderPaste =
      this._getIsSmt() &&
      !this._preserveSolderPaste &&
      !subcircuit._isInflatedFromCircuitJson
    const platedHoleLayers = this.getAvailablePcbLayers()
    const soldermaskMargin = props.solderMaskMargin
    const isCoveredWithSolderMask = props.coveredWithSolderMask ?? false

    this.emitSolderMaskMarginWarning(isCoveredWithSolderMask, soldermaskMargin)

    const { isFlipped } = this._getPcbPrimitiveFlippedHelpers()
    const transform = this._computePcbGlobalTransformBeforeLayout()
    // _computePcbGlobalTransformBeforeLayout composes flipY() for flipped
    // footprints; account for that reflection before extracting the angle.
    const decomposedTransform = decomposeTSR(transform, false, isFlipped)
    const rotationDegrees = (decomposedTransform.rotation.angle * 180) / Math.PI
    const normalizedRotationDegrees = ((rotationDegrees % 360) + 360) % 360
    const finalRotationDegrees = normalizedRotationDegrees

    if (props.shape === "circle") {
      const pcb_plated_hole = db.pcb_plated_hole.insert({
        pcb_component_id,
        pcb_port_id: this.matchedPort?.pcb_port_id!,
        // @ts-ignore - some issue with circuit-json union type
        outer_diameter: props.outerDiameter,
        hole_diameter: props.holeDiameter,
        shape: "circle" as const,
        port_hints: this.getNameAndAliases(),
        x: position.x,
        y: position.y,
        layers: platedHoleLayers,
        soldermask_margin: soldermaskMargin,
        is_covered_with_solder_mask: isCoveredWithSolderMask,
        subcircuit_id: subcircuit?.subcircuit_id ?? undefined,
        pcb_group_id: this.getGroup()?.pcb_group_id ?? undefined,
      })

      this.pcb_plated_hole_id = pcb_plated_hole.pcb_plated_hole_id
      // Cached apertures are restored as SolderPaste components. Preserve
      // their geometry or absence when inflating the hole.
      if (shouldCreateSolderPaste) {
        db.pcb_solder_paste.insert({
          pcb_component_id: pcb_component_id ?? undefined,
          layer: "top",
          shape: "circle",
          // @ts-ignore: no idea why this is triggering
          radius: props.outerDiameter / 2,
          x: position.x,
          y: position.y,
          subcircuit_id: subcircuit?.subcircuit_id ?? undefined,
          pcb_group_id: this.getGroup()?.pcb_group_id ?? undefined,
        })
        db.pcb_solder_paste.insert({
          pcb_component_id: pcb_component_id ?? undefined,
          layer: "bottom",
          shape: "circle",
          // @ts-ignore: no idea why this is triggering
          radius: props.outerDiameter / 2,
          x: position.x,
          y: position.y,
          subcircuit_id: subcircuit?.subcircuit_id ?? undefined,
          pcb_group_id: this.getGroup()?.pcb_group_id ?? undefined,
        })
      }
    } else if (props.shape === "pill" && props.rectPad) {
      const holeOffset = transformHoleOffset(
        transform,
        props.holeOffsetX ?? 0,
        props.holeOffsetY ?? 0,
      )
      const pcb_plated_hole = db.pcb_plated_hole.insert({
        pcb_component_id,
        pcb_port_id: this.matchedPort?.pcb_port_id!,
        outer_width: props.outerWidth,
        outer_height: props.outerHeight,
        hole_width: props.holeWidth,
        hole_height: props.holeHeight,
        shape: "rotated_pill_hole_with_rect_pad",
        type: "pcb_plated_hole",
        port_hints: this.getNameAndAliases(),
        x: position.x,
        y: position.y,
        layers: platedHoleLayers,
        soldermask_margin: soldermaskMargin,
        is_covered_with_solder_mask: isCoveredWithSolderMask,
        subcircuit_id: subcircuit?.subcircuit_id ?? undefined,
        pcb_group_id: this.getGroup()?.pcb_group_id ?? undefined,
        hole_shape: "rotated_pill",
        pad_shape: "rect",
        hole_ccw_rotation: finalRotationDegrees,
        rect_ccw_rotation: finalRotationDegrees,
        rect_pad_width: props.outerWidth,
        rect_pad_height: props.outerHeight,
        hole_offset_x: holeOffset.x,
        hole_offset_y: holeOffset.y,
      } as Omit<PcbHoleRotatedPillWithRectPad, "pcb_plated_hole_id">)

      this.pcb_plated_hole_id = pcb_plated_hole.pcb_plated_hole_id

      // TODO: add solder paste
    } else if (props.shape === "pill" || props.shape === "oval") {
      const pcb_plated_hole = db.pcb_plated_hole.insert({
        pcb_component_id,
        pcb_port_id: this.matchedPort?.pcb_port_id!,
        outer_width: props.outerWidth,
        outer_height: props.outerHeight,
        hole_width: props.holeWidth,
        hole_height: props.holeHeight,
        shape: props.shape,
        port_hints: this.getNameAndAliases(),
        x: position.x,
        y: position.y,
        layers: platedHoleLayers,
        soldermask_margin: soldermaskMargin,
        is_covered_with_solder_mask: isCoveredWithSolderMask,
        subcircuit_id: subcircuit?.subcircuit_id ?? undefined,
        pcb_group_id: this.getGroup()?.pcb_group_id ?? undefined,
        ccw_rotation: finalRotationDegrees,
        // NOTE: currently PcbPlatedHoleOval erroneously includes both the shape "pill" and "oval"
      } as PcbPlatedHoleOval)

      this.pcb_plated_hole_id = pcb_plated_hole.pcb_plated_hole_id
      if (props.shape === "pill" && shouldCreateSolderPaste) {
        db.pcb_solder_paste.insert({
          pcb_component_id: pcb_component_id ?? undefined,
          layer: "top",
          shape: "rotated_pill",
          radius: Math.min(props.outerWidth, props.outerHeight) / 2,
          ccw_rotation: finalRotationDegrees,
          width: props.outerWidth,
          height: props.outerHeight,
          x: position.x,
          y: position.y,
          subcircuit_id: subcircuit?.subcircuit_id ?? undefined,
          pcb_group_id: this.getGroup()?.pcb_group_id ?? undefined,
        })
        db.pcb_solder_paste.insert({
          pcb_component_id: pcb_component_id ?? undefined,
          layer: "bottom",
          shape: "rotated_pill",
          radius: Math.min(props.outerWidth, props.outerHeight) / 2,
          ccw_rotation: finalRotationDegrees,
          width: props.outerWidth,
          height: props.outerHeight,
          x: position.x,
          y: position.y,
          subcircuit_id: subcircuit?.subcircuit_id ?? undefined,
          pcb_group_id: this.getGroup()?.pcb_group_id ?? undefined,
        })
      } else if (props.shape === "oval" && shouldCreateSolderPaste) {
        db.pcb_solder_paste.insert({
          pcb_component_id: pcb_component_id ?? undefined,
          layer: "top",
          shape: "oval",
          width: props.outerWidth,
          height: props.outerHeight,
          x: position.x,
          y: position.y,
          subcircuit_id: subcircuit?.subcircuit_id ?? undefined,
          pcb_group_id: this.getGroup()?.pcb_group_id ?? undefined,
        })
        db.pcb_solder_paste.insert({
          pcb_component_id: pcb_component_id ?? undefined,
          layer: "bottom",
          shape: "oval",
          width: props.outerWidth,
          height: props.outerHeight,
          x: position.x,
          y: position.y,
          subcircuit_id: subcircuit?.subcircuit_id ?? undefined,
          pcb_group_id: this.getGroup()?.pcb_group_id ?? undefined,
        })
      }
    } else if (props.shape === "circular_hole_with_rect_pad") {
      const holeOffset = transformHoleOffset(
        transform,
        props.holeOffsetX ?? 0,
        props.holeOffsetY ?? 0,
      )
      const pcb_plated_hole = db.pcb_plated_hole.insert({
        pcb_component_id,
        pcb_port_id: this.matchedPort?.pcb_port_id!,
        hole_diameter: props.holeDiameter,
        rect_pad_width: props.rectPadWidth,
        rect_pad_height: props.rectPadHeight,
        shape: "circular_hole_with_rect_pad" as const,
        port_hints: this.getNameAndAliases(),
        x: position.x,
        y: position.y,
        layers: platedHoleLayers,
        soldermask_margin: soldermaskMargin,
        is_covered_with_solder_mask: isCoveredWithSolderMask,
        subcircuit_id: subcircuit?.subcircuit_id ?? undefined,
        pcb_group_id: this.getGroup()?.pcb_group_id ?? undefined,
        hole_offset_x: holeOffset.x,
        hole_offset_y: holeOffset.y,
        rect_border_radius: props.rectBorderRadius ?? 0,
        rect_ccw_rotation: finalRotationDegrees,
      } as PcbHoleCircularWithRectPad)
      this.pcb_plated_hole_id = pcb_plated_hole.pcb_plated_hole_id
    } else if (props.shape === "pill_hole_with_rect_pad") {
      const holeOffset = transformHoleOffset(
        transform,
        props.holeOffsetX ?? 0,
        props.holeOffsetY ?? 0,
      )
      if (finalRotationDegrees !== 0) {
        const pcb_plated_hole = db.pcb_plated_hole.insert({
          pcb_component_id,
          pcb_port_id: this.matchedPort?.pcb_port_id!,
          hole_width: props.holeWidth,
          hole_height: props.holeHeight,
          rect_pad_width: props.rectPadWidth,
          rect_pad_height: props.rectPadHeight,
          hole_offset_x: holeOffset.x,
          hole_offset_y: holeOffset.y,
          shape: "rotated_pill_hole_with_rect_pad" as const,
          type: "pcb_plated_hole",
          hole_shape: "rotated_pill",
          pad_shape: "rect",
          hole_ccw_rotation: finalRotationDegrees,
          rect_ccw_rotation: finalRotationDegrees,
          rect_border_radius: props.rectBorderRadius,
          port_hints: this.getNameAndAliases(),
          x: position.x,
          y: position.y,
          layers: platedHoleLayers,
          soldermask_margin: soldermaskMargin,
          is_covered_with_solder_mask: isCoveredWithSolderMask,
          subcircuit_id: subcircuit?.subcircuit_id ?? undefined,
          pcb_group_id: this.getGroup()?.pcb_group_id ?? undefined,
        } as PcbHoleRotatedPillWithRectPad)
        this.pcb_plated_hole_id = pcb_plated_hole.pcb_plated_hole_id
      } else {
        const pcb_plated_hole = db.pcb_plated_hole.insert({
          pcb_component_id,
          pcb_port_id: this.matchedPort?.pcb_port_id!,
          hole_width: props.holeWidth,
          hole_height: props.holeHeight,
          rect_pad_width: props.rectPadWidth,
          rect_pad_height: props.rectPadHeight,
          hole_offset_x: holeOffset.x,
          hole_offset_y: holeOffset.y,
          shape: "pill_hole_with_rect_pad" as const,
          rect_border_radius: props.rectBorderRadius,
          port_hints: this.getNameAndAliases(),
          x: position.x,
          y: position.y,
          layers: platedHoleLayers,
          soldermask_margin: soldermaskMargin,
          is_covered_with_solder_mask: isCoveredWithSolderMask,
          subcircuit_id: subcircuit?.subcircuit_id ?? undefined,
          pcb_group_id: this.getGroup()?.pcb_group_id ?? undefined,
        } as PcbHolePillWithRectPad)
        this.pcb_plated_hole_id = pcb_plated_hole.pcb_plated_hole_id
      }
    } else if (props.shape === "hole_with_polygon_pad") {
      // Pad outline points are relative to the hole position (x, y)
      const padOutline = (props.padOutline || []).map((point) => {
        let x = point.x
        if (typeof x !== "number") x = parseFloat(String(x))
        let y = point.y
        if (typeof y !== "number") y = parseFloat(String(y))
        return {
          x,
          y,
        }
      })

      let holeOffsetX = props.holeOffsetX
      if (typeof holeOffsetX !== "number") {
        holeOffsetX = parseFloat(String(holeOffsetX || 0))
      }
      let holeOffsetY = props.holeOffsetY
      if (typeof holeOffsetY !== "number") {
        holeOffsetY = parseFloat(String(holeOffsetY || 0))
      }
      const holeOffset = transformHoleOffset(
        transform,
        holeOffsetX,
        holeOffsetY,
      )

      const pcb_plated_hole = db.pcb_plated_hole.insert({
        pcb_component_id,
        pcb_port_id: this.matchedPort?.pcb_port_id!,
        shape: "hole_with_polygon_pad" as const,
        hole_shape: props.holeShape || "circle",
        hole_diameter: props.holeDiameter,
        hole_width: props.holeWidth,
        hole_height: props.holeHeight,
        pad_outline: padOutline,
        ccw_rotation: finalRotationDegrees,
        hole_offset_x: holeOffset.x,
        hole_offset_y: holeOffset.y,
        port_hints: this.getNameAndAliases(),
        x: position.x,
        y: position.y,
        layers: platedHoleLayers,
        soldermask_margin: soldermaskMargin,
        is_covered_with_solder_mask: isCoveredWithSolderMask,
        subcircuit_id: subcircuit?.subcircuit_id ?? undefined,
        pcb_group_id: this.getGroup()?.pcb_group_id ?? undefined,
      } as PcbHoleWithPolygonPad)
      this.pcb_plated_hole_id = pcb_plated_hole.pcb_plated_hole_id
    }
  }

  doInitialPcbPortAttachment(): void {
    if (this.root?.pcbDisabled) return
    const { db } = this.root!
    db.pcb_plated_hole.update(this.pcb_plated_hole_id!, {
      pcb_port_id: this.matchedPort?.pcb_port_id!,
    })
  }

  _moveCircuitJsonElements({
    deltaX,
    deltaY,
  }: { deltaX: number; deltaY: number }) {
    if (this.root?.pcbDisabled) return
    const { db } = this.root!
    if (!this.pcb_plated_hole_id) return

    const hole = db.pcb_plated_hole.get(this.pcb_plated_hole_id)
    if (hole) {
      const newCenter = {
        x: hole.x + deltaX,
        y: hole.y + deltaY,
      }
      this._setPositionFromLayout(newCenter)
    }
  }
}
