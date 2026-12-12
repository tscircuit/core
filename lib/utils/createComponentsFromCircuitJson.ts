import { getUnitVectorFromDirection } from "@tscircuit/math-utils"
import type { PcbSoldermaskOpeningProps, PinLabelsProp } from "@tscircuit/props"
import {
  type AnyCircuitElement,
  type PcbSmtPad,
  type PcbSolderPastePolygon,
  type SchematicComponent,
  layer_ref,
  pcb_via,
} from "circuit-json"
import type { NormalComponent } from "lib/components/base-components/NormalComponent"
import { CopperText } from "lib/components/primitive-components/CopperText"
import { CourtyardCircle } from "lib/components/primitive-components/CourtyardCircle"
import { CourtyardOutline } from "lib/components/primitive-components/CourtyardOutline"
import { CourtyardRect } from "lib/components/primitive-components/CourtyardRect"
import { Cutout } from "lib/components/primitive-components/Cutout"
import { FabricationNoteDimension } from "lib/components/primitive-components/FabricationNoteDimension"
import { FabricationNotePath } from "lib/components/primitive-components/FabricationNotePath"
import { FabricationNoteRect } from "lib/components/primitive-components/FabricationNoteRect"
import { FabricationNoteText } from "lib/components/primitive-components/FabricationNoteText"
import { Hole } from "lib/components/primitive-components/Hole"
import { Keepout } from "lib/components/primitive-components/Keepout"
import { PcbNoteDimension } from "lib/components/primitive-components/PcbNoteDimension"
import { PcbNoteLine } from "lib/components/primitive-components/PcbNoteLine"
import { PcbNotePath } from "lib/components/primitive-components/PcbNotePath"
import { PcbNoteRect } from "lib/components/primitive-components/PcbNoteRect"
import { PcbNoteText } from "lib/components/primitive-components/PcbNoteText"
import { PcbSoldermaskOpening } from "lib/components/primitive-components/PcbSoldermaskOpening"
import { PcbTrace } from "lib/components/primitive-components/PcbTrace"
import { PcbVia } from "lib/components/primitive-components/PcbVia"
import { PlatedHole } from "lib/components/primitive-components/PlatedHole"
import { Port } from "lib/components/primitive-components/Port/Port"
import { SchematicArc } from "lib/components/primitive-components/SchematicArc"
import { SchematicCircle } from "lib/components/primitive-components/SchematicCircle"
import { SchematicLine } from "lib/components/primitive-components/SchematicLine"
import { SchematicPath } from "lib/components/primitive-components/SchematicPath"
import { SchematicRect } from "lib/components/primitive-components/SchematicRect"
import { SchematicText } from "lib/components/primitive-components/SchematicText"
import { SilkscreenCircle } from "lib/components/primitive-components/SilkscreenCircle"
import { SilkscreenLine } from "lib/components/primitive-components/SilkscreenLine"
import { SilkscreenPath } from "lib/components/primitive-components/SilkscreenPath"
import { SilkscreenRect } from "lib/components/primitive-components/SilkscreenRect"
import { SilkscreenText } from "lib/components/primitive-components/SilkscreenText"
import { SmtPad } from "lib/components/primitive-components/SmtPad"
import { SolderPaste } from "lib/components/primitive-components/SolderPaste"
import { SymbolComponent } from "lib/components/primitive-components/Symbol"
import type { PrimitiveComponent } from "../components/base-components/PrimitiveComponent"
import { createPinrowSilkscreenText } from "./createPinrowSilkscreenText"
import { getImportedInternallyConnectedPinNames } from "./get-imported-internally-connected-pin-names"
import { joinImportedCourtyardOutlines } from "./join-imported-courtyard-outlines"

type SchematicPrimitiveWithStrokeWidth = Extract<
  AnyCircuitElement,
  { type: (typeof schematicPrimitiveTypesWithStrokeWidth)[number] }
>

const calculateCcwRotation = (
  componentRotationStr: string | undefined | null,
  elementCcwRotation: number | undefined | null,
): number => {
  const componentAngle = parseInt(componentRotationStr || "0", 10)
  let totalRotation: number
  if (elementCcwRotation !== undefined && elementCcwRotation !== null) {
    totalRotation = elementCcwRotation - componentAngle
  } else {
    totalRotation = componentAngle
  }

  const normalizedRotation = ((totalRotation % 360) + 360) % 360

  return normalizedRotation
}

const optional = <T>(value: T | null | undefined): T | undefined =>
  value ?? undefined

const toLocalHoleOffset = (
  holeOffsetX: number | undefined,
  holeOffsetY: number | undefined,
  ccwRotationDegrees: number | undefined,
): { holeOffsetX: number | undefined; holeOffsetY: number | undefined } => {
  if (holeOffsetX === undefined && holeOffsetY === undefined) {
    return { holeOffsetX: undefined, holeOffsetY: undefined }
  }
  const rotation = ccwRotationDegrees ?? 0
  if (rotation === 0) {
    return { holeOffsetX, holeOffsetY }
  }
  const x = holeOffsetX ?? 0
  const y = holeOffsetY ?? 0
  const radians = (-rotation * Math.PI) / 180
  const cos = Math.cos(radians)
  const sin = Math.sin(radians)
  const localX = x * cos - y * sin
  const localY = x * sin + y * cos
  return {
    holeOffsetX: Math.abs(localX) < 1e-12 ? 0 : localX,
    holeOffsetY: Math.abs(localY) < 1e-12 ? 0 : localY,
  }
}

const getPinNumberFromPortHints = (
  portHints: string[] | undefined,
): number | undefined => {
  for (const hint of portHints ?? []) {
    if (/^\d+$/.test(hint)) return Number(hint)

    const pinNameMatch = /^pin(\d+)$/i.exec(hint)
    if (pinNameMatch) return Number(pinNameMatch[1])
  }
}

const getFacingDirectionFromSide = (side: string) => {
  switch (side) {
    case "left":
    case "right":
      return side
    case "top":
      return "up"
    case "bottom":
      return "down"
  }
  return null
}

const schematicPrimitiveTypesWithStrokeWidth = [
  "schematic_line",
  "schematic_rect",
  "schematic_circle",
  "schematic_arc",
  "schematic_path",
] as const

const isSchematicPrimitiveWithStrokeWidth = (
  elm: AnyCircuitElement,
): elm is SchematicPrimitiveWithStrokeWidth =>
  schematicPrimitiveTypesWithStrokeWidth.includes(
    elm.type as (typeof schematicPrimitiveTypesWithStrokeWidth)[number],
  )

const getSchematicSymbolId = (elm: AnyCircuitElement): string | undefined => {
  if (!("schematic_symbol_id" in elm)) return undefined
  if (typeof elm.schematic_symbol_id === "string") {
    return elm.schematic_symbol_id
  }
  return undefined
}

export const createComponentsFromCircuitJson = (
  {
    sourcePortOwner,
    componentName,
    componentRotation,
    footprinterString,
    pinLabels,
    pcbPinLabels,
    preserveSolderPaste,
  }: {
    sourcePortOwner?: NormalComponent
    componentName: string
    componentRotation: string
    footprinterString?: string
    pinLabels?: PinLabelsProp
    pcbPinLabels?: PinLabelsProp
    preserveSolderPaste?: boolean
  },
  circuitJson: AnyCircuitElement[],
): PrimitiveComponent[] => {
  const importedSmtPads = new Map<PcbSmtPad["pcb_smtpad_id"], SmtPad>()
  // Explicit stencil records own paste geometry; legacy pad-only inputs retain defaults.
  const preserveAuthoredSolderPaste =
    preserveSolderPaste ??
    circuitJson.some((element) => element.type === "pcb_solder_paste")
  const joinedCourtyards = joinImportedCourtyardOutlines(
    circuitJson.filter((elm) => elm.type === "pcb_courtyard_outline"),
    componentName,
  )
  const importedSourcePorts = circuitJson.filter(
    (elm) => elm.type === "source_port",
  )
  if (sourcePortOwner) {
    const internalGroups = getImportedInternallyConnectedPinNames(circuitJson)
    if (internalGroups !== undefined) {
      sourcePortOwner._importedInternallyConnectedPinNames = internalGroups
    }
  }
  if (sourcePortOwner && importedSourcePorts.length > 0) {
    sourcePortOwner._importedSourcePorts = importedSourcePorts
    for (const port of sourcePortOwner._getAllPortsFromChildren()) {
      port._markDirty("SourceRender")
    }
  }
  const components: PrimitiveComponent[] = []
  const addImportedSmtPad = (record: PcbSmtPad, pad: SmtPad) => {
    components.push(pad)
    importedSmtPads.set(record.pcb_smtpad_id, pad)
  }
  const schematicSymbolsByImportedId = new Map<string, SymbolComponent>()
  const schematicComponentsByImportedId = new Map<string, SchematicComponent>()
  const sourceComponentIdByPcbComponentId = new Map<string, string>()
  const sourcePortsByImportedId = new Map<
    string,
    Extract<AnyCircuitElement, { type: "source_port" }>
  >()
  const sourcePortsByComponentAndPinNumber = new Map<
    string,
    Map<number, Extract<AnyCircuitElement, { type: "source_port" }>>
  >()
  const schematicStrokeWidthBySymbolId = new Map<string, number>()

  for (const elm of circuitJson) {
    if (
      elm.type === "pcb_component" &&
      typeof elm.source_component_id === "string"
    ) {
      sourceComponentIdByPcbComponentId.set(
        elm.pcb_component_id,
        elm.source_component_id,
      )
    }

    if (elm.type === "source_port") {
      sourcePortsByImportedId.set(elm.source_port_id, elm)
      if (
        typeof elm.pin_number === "number" &&
        typeof elm.source_component_id === "string"
      ) {
        let sourcePortsByPinNumber = sourcePortsByComponentAndPinNumber.get(
          elm.source_component_id,
        )
        if (!sourcePortsByPinNumber) {
          sourcePortsByPinNumber = new Map()
          sourcePortsByComponentAndPinNumber.set(
            elm.source_component_id,
            sourcePortsByPinNumber,
          )
        }
        sourcePortsByPinNumber.set(elm.pin_number, elm)
      }
    }
  }

  const getPortHintsWithSourcePortAliases = (
    portHints: string[] | undefined,
    pcbComponentId: string | undefined,
  ) => {
    const pinNumber = getPinNumberFromPortHints(portHints)
    if (typeof pcbComponentId !== "string") return portHints
    const sourceComponentId =
      sourceComponentIdByPcbComponentId.get(pcbComponentId)
    if (typeof pinNumber !== "number" || !sourceComponentId) return portHints
    const sourcePort = sourcePortsByComponentAndPinNumber
      .get(sourceComponentId)
      ?.get(pinNumber)

    if (!sourcePort) return portHints

    const mergedPortHints = Array.from(
      new Set(
        [
          ...(portHints ?? []),
          ...(sourcePort.port_hints ?? []),
          sourcePort.name,
        ].filter(
          (alias): alias is string =>
            typeof alias === "string" && alias.length > 0,
        ),
      ),
    )

    if (mergedPortHints.length > 0) return mergedPortHints
    return portHints
  }

  for (const elm of circuitJson) {
    if (elm.type !== "schematic_symbol") continue

    const schematicSymbol = new SymbolComponent({
      name: elm.name,
    })
    schematicSymbolsByImportedId.set(elm.schematic_symbol_id, schematicSymbol)
    components.push(schematicSymbol)
  }

  for (const elm of circuitJson) {
    if (!isSchematicPrimitiveWithStrokeWidth(elm)) continue

    const schematicSymbolId = getSchematicSymbolId(elm)
    const strokeWidth = elm.stroke_width
    if (
      !schematicSymbolId ||
      typeof strokeWidth !== "number" ||
      !Number.isFinite(strokeWidth) ||
      schematicStrokeWidthBySymbolId.has(schematicSymbolId)
    ) {
      continue
    }

    schematicStrokeWidthBySymbolId.set(schematicSymbolId, strokeWidth)
  }

  for (const elm of circuitJson) {
    if (elm.type !== "schematic_component") continue
    schematicComponentsByImportedId.set(elm.schematic_component_id, elm)
  }

  const addSchematicPrimitive = (
    elm: AnyCircuitElement,
    primitive: PrimitiveComponent,
  ) => {
    let schematicSymbolId = getSchematicSymbolId(elm)
    if (
      schematicSymbolId === undefined &&
      "schematic_component_id" in elm &&
      typeof elm.schematic_component_id === "string"
    ) {
      schematicSymbolId = schematicComponentsByImportedId.get(
        elm.schematic_component_id,
      )?.schematic_symbol_id
    }
    if (typeof schematicSymbolId === "string") {
      const parentSymbol = schematicSymbolsByImportedId.get(schematicSymbolId)
      if (parentSymbol) {
        parentSymbol.add(primitive)
        return
      }
    }
    components.push(primitive)
  }

  for (const elm of circuitJson) {
    let resolvedPortHints: string[] | undefined
    if ("port_hints" in elm) {
      resolvedPortHints = elm.port_hints
      if ("pcb_component_id" in elm) {
        resolvedPortHints = getPortHintsWithSourcePortAliases(
          elm.port_hints,
          elm.pcb_component_id,
        )
      }
    }

    // When rebuilding rendered copper, do not recreate an automatic aperture
    // that was deliberately suppressed (for example, for a windowed stencil).
    const hasImportedAperture =
      elm.type === "pcb_smtpad" &&
      circuitJson.some(
        (paste) =>
          paste.type === "pcb_solder_paste" &&
          paste.pcb_smtpad_id === elm.pcb_smtpad_id &&
          paste.shape !== "polygon" &&
          paste.shape !== "oval",
      )
    const noSolderPaste =
      hasImportedAperture ||
      (preserveAuthoredSolderPaste &&
        elm.type === "pcb_smtpad" &&
        !circuitJson.some(
          (paste) =>
            paste.type === "pcb_solder_paste" &&
            paste.pcb_smtpad_id === elm.pcb_smtpad_id,
        ))

    if (elm.type === "pcb_solder_paste") {
      continue
    }
    if (elm.type === "pcb_soldermask_opening") {
      let openingProps: PcbSoldermaskOpeningProps
      if (elm.shape === "polygon") {
        openingProps = {
          shape: "polygon",
          layer: elm.layer,
          points: elm.points,
        }
      } else if (elm.shape === "circle") {
        openingProps = {
          shape: "circle",
          layer: elm.layer,
          pcbX: elm.x,
          pcbY: elm.y,
          radius: elm.radius,
        }
      } else {
        let pcbRotation = 0
        if (elm.shape === "rotated_rect") {
          pcbRotation = elm.ccw_rotation
        }
        openingProps = {
          shape: "rect",
          layer: elm.layer,
          pcbX: elm.x,
          pcbY: elm.y,
          width: elm.width,
          height: elm.height,
          pcbRotation,
        }
      }
      components.push(new PcbSoldermaskOpening(openingProps))
    } else if (elm.type === "pcb_smtpad" && elm.shape === "rect") {
      addImportedSmtPad(
        elm,
        new SmtPad({
          pcbX: elm.x,
          pcbY: elm.y,
          layer: elm.layer,
          shape: "rect",
          height: elm.height,
          width: elm.width,
          portHints: resolvedPortHints,
          rectBorderRadius: elm.rect_border_radius,
          noSolderPaste,
          coveredWithSolderMask: elm.is_covered_with_solder_mask,
          solderMaskMargin: elm.soldermask_margin,
        }),
      )
    } else if (elm.type === "pcb_smtpad" && elm.shape === "circle") {
      addImportedSmtPad(
        elm,
        new SmtPad({
          pcbX: elm.x,
          pcbY: elm.y,
          layer: elm.layer,
          shape: "circle",
          radius: elm.radius,
          portHints: resolvedPortHints,
          noSolderPaste,
          coveredWithSolderMask: elm.is_covered_with_solder_mask,
          solderMaskMargin: elm.soldermask_margin,
        }),
      )
    } else if (elm.type === "pcb_smtpad" && elm.shape === "pill") {
      addImportedSmtPad(
        elm,
        new SmtPad({
          shape: "pill",
          height: elm.height,
          width: elm.width,
          radius: elm.radius,
          portHints: resolvedPortHints,
          pcbX: elm.x,
          pcbY: elm.y,
          layer: elm.layer,
          noSolderPaste,
          coveredWithSolderMask: elm.is_covered_with_solder_mask,
          solderMaskMargin: elm.soldermask_margin,
        }),
      )
    } else if (elm.type === "pcb_smtpad" && elm.shape === "rotated_pill") {
      addImportedSmtPad(
        elm,
        new SmtPad({
          shape: "rotated_pill",
          height: elm.height,
          width: elm.width,
          radius: elm.radius,
          portHints: resolvedPortHints,
          pcbX: elm.x,
          pcbY: elm.y,
          layer: elm.layer,
          ccwRotation: elm.ccw_rotation,
          noSolderPaste,
          coveredWithSolderMask: elm.is_covered_with_solder_mask,
          solderMaskMargin: elm.soldermask_margin,
        }),
      )
    } else if (elm.type === "pcb_smtpad" && elm.shape === "rotated_rect") {
      const smtpad = new SmtPad({
        pcbX: elm.x,
        pcbY: elm.y,
        layer: elm.layer,
        shape: "rotated_rect",
        height: elm.height,
        width: elm.width,
        ccwRotation: elm.ccw_rotation,
        cornerRadius: elm.corner_radius,
        portHints: resolvedPortHints,
        noSolderPaste,
        coveredWithSolderMask: elm.is_covered_with_solder_mask,
        solderMaskMargin: elm.soldermask_margin,
      })
      smtpad._importedRectBorderRadius = elm.rect_border_radius
      addImportedSmtPad(elm, smtpad)
    } else if (elm.type === "pcb_smtpad" && elm.shape === "polygon") {
      const smtpad = new SmtPad({
        shape: "polygon",
        points: elm.points,
        portHints: resolvedPortHints,
        layer: elm.layer,
        coveredWithSolderMask: elm.is_covered_with_solder_mask,
        solderMaskMargin: elm.soldermask_margin,
      })
      const polygonPaste = circuitJson.filter(
        (paste): paste is PcbSolderPastePolygon =>
          paste.type === "pcb_solder_paste" &&
          paste.shape === "polygon" &&
          paste.pcb_smtpad_id === elm.pcb_smtpad_id,
      )
      if (preserveAuthoredSolderPaste || polygonPaste.length > 0) {
        smtpad._inflatedPcbSolderPaste = polygonPaste
      }
      addImportedSmtPad(elm, smtpad)
    } else if (elm.type === "pcb_silkscreen_path") {
      components.push(
        new SilkscreenPath({
          layer: elm.layer,
          route: elm.route,
          strokeWidth: elm.stroke_width,
        }),
      )
    } else if (elm.type === "pcb_copper_text") {
      components.push(
        new CopperText({
          text: elm.text,
          pcbX: elm.anchor_position.x,
          pcbY: elm.anchor_position.y,
          pcbRotation: elm.ccw_rotation,
          anchorAlignment: elm.anchor_alignment,
          fontSize: elm.font_size,
          layer: elm.layer,
          mirrored: elm.is_mirrored,
          knockout: elm.is_knockout,
        }),
      )
    } else if (elm.type === "pcb_plated_hole") {
      if (elm.shape === "circle") {
        components.push(
          new PlatedHole({
            pcbX: elm.x,
            pcbY: elm.y,
            shape: "circle",
            holeDiameter: elm.hole_diameter,
            outerDiameter: elm.outer_diameter,
            portHints: resolvedPortHints,
          }),
        )
      } else if (elm.shape === "circular_hole_with_rect_pad") {
        const localOffset = toLocalHoleOffset(
          elm.hole_offset_x,
          elm.hole_offset_y,
          elm.rect_ccw_rotation,
        )
        components.push(
          new PlatedHole({
            pcbX: elm.x,
            pcbY: elm.y,
            shape: "circular_hole_with_rect_pad",
            holeDiameter: elm.hole_diameter,
            rectPadHeight: elm.rect_pad_height,
            rectPadWidth: elm.rect_pad_width,
            portHints: resolvedPortHints,
            rectBorderRadius: elm.rect_border_radius,
            pcbRotation: elm.rect_ccw_rotation,
            holeOffsetX: localOffset.holeOffsetX,
            holeOffsetY: localOffset.holeOffsetY,
          }),
        )
      } else if (elm.shape === "pill" || elm.shape === "oval") {
        components.push(
          new PlatedHole({
            pcbX: elm.x,
            pcbY: elm.y,
            shape: elm.shape,
            holeWidth: elm.hole_width,
            holeHeight: elm.hole_height,
            outerWidth: elm.outer_width,
            outerHeight: elm.outer_height,
            portHints: resolvedPortHints,
          }),
        )
      } else if (elm.shape === "pill_hole_with_rect_pad") {
        components.push(
          new PlatedHole({
            pcbX: elm.x,
            pcbY: elm.y,
            shape: "pill_hole_with_rect_pad",
            holeShape: "pill",
            padShape: "rect",
            holeWidth: elm.hole_width,
            holeHeight: elm.hole_height,
            rectPadWidth: elm.rect_pad_width,
            rectPadHeight: elm.rect_pad_height,
            rectBorderRadius: elm.rect_border_radius,
            portHints: resolvedPortHints,
            holeOffsetX: elm.hole_offset_x,
            holeOffsetY: elm.hole_offset_y,
          }),
        )
      } else if (elm.shape === "rotated_pill_hole_with_rect_pad") {
        const localOffset = toLocalHoleOffset(
          elm.hole_offset_x,
          elm.hole_offset_y,
          elm.hole_ccw_rotation,
        )
        components.push(
          new PlatedHole({
            pcbX: elm.x,
            pcbY: elm.y,
            shape: "pill_hole_with_rect_pad",
            holeShape: "pill",
            padShape: "rect",
            holeWidth: elm.hole_width,
            holeHeight: elm.hole_height,
            rectPadWidth: elm.rect_pad_width,
            rectPadHeight: elm.rect_pad_height,
            rectBorderRadius: elm.rect_border_radius,
            portHints: resolvedPortHints,
            holeOffsetX: localOffset.holeOffsetX,
            holeOffsetY: localOffset.holeOffsetY,
            pcbRotation: elm.hole_ccw_rotation,
          }),
        )
      } else if (elm.shape === "hole_with_polygon_pad") {
        const localOffset = toLocalHoleOffset(
          elm.hole_offset_x,
          elm.hole_offset_y,
          elm.ccw_rotation,
        )
        components.push(
          new PlatedHole({
            pcbX: elm.x,
            pcbY: elm.y,
            shape: "hole_with_polygon_pad",
            holeShape: elm.hole_shape || "circle",
            holeDiameter: elm.hole_diameter,
            holeWidth: elm.hole_width,
            holeHeight: elm.hole_height,
            padOutline: elm.pad_outline || [],
            pcbRotation: elm.ccw_rotation,
            holeOffsetX: localOffset.holeOffsetX,
            holeOffsetY: localOffset.holeOffsetY,
            portHints: resolvedPortHints,
          }),
        )
      }
    } else if (elm.type === "pcb_keepout" && elm.shape === "circle") {
      components.push(
        new Keepout({
          warningOnly: elm.warning_only,
          allowTraces: elm.allow_traces,
          allowPlacements: elm.allow_placements,
          layers: elm.layers.map((layer) => layer_ref.parse(layer)),
          pcbX: elm.center.x,
          pcbY: elm.center.y,
          shape: "circle",
          radius: elm.radius,
        }),
      )
    } else if (elm.type === "pcb_keepout" && elm.shape === "rect") {
      components.push(
        new Keepout({
          warningOnly: elm.warning_only,
          allowTraces: elm.allow_traces,
          allowPlacements: elm.allow_placements,
          layers: elm.layers.map((layer) => layer_ref.parse(layer)),
          pcbX: elm.center.x,
          pcbY: elm.center.y,
          shape: "rect",
          width: elm.width,
          height: elm.height,
        }),
      )
    } else if (elm.type === "pcb_hole" && elm.hole_shape === "circle") {
      components.push(
        new Hole({
          pcbX: elm.x,
          pcbY: elm.y,
          diameter: elm.hole_diameter,
        }),
      )
    } else if (elm.type === "pcb_hole" && elm.hole_shape === "rect") {
      components.push(
        new Hole({
          pcbX: elm.x,
          pcbY: elm.y,
          shape: "rect",
          width: elm.hole_width,
          height: elm.hole_height,
        }),
      )
    } else if (elm.type === "pcb_hole" && elm.hole_shape === "pill") {
      components.push(
        new Hole({
          pcbX: elm.x,
          pcbY: elm.y,
          shape: "pill",
          width: elm.hole_width,
          height: elm.hole_height,
        }),
      )
    } else if (elm.type === "pcb_hole" && elm.hole_shape === "oval") {
      components.push(
        new Hole({
          pcbX: elm.x,
          pcbY: elm.y,
          shape: "oval",
          width: elm.hole_width,
          height: elm.hole_height,
        }),
      )
    } else if (elm.type === "pcb_hole" && elm.hole_shape === "rotated_pill") {
      components.push(
        new Hole({
          pcbX: elm.x,
          pcbY: elm.y,
          shape: "pill",
          width: elm.hole_width,
          height: elm.hole_height,
          pcbRotation: elm.ccw_rotation,
        }),
      )
    } else if (elm.type === "pcb_cutout") {
      if (elm.shape === "rect") {
        components.push(
          new Cutout({
            pcbX: elm.center.x,
            pcbY: elm.center.y,
            shape: "rect",
            width: elm.width,
            height: elm.height,
          }),
        )
      } else if (elm.shape === "circle") {
        components.push(
          new Cutout({
            pcbX: elm.center.x,
            pcbY: elm.center.y,
            shape: "circle",
            radius: elm.radius,
          }),
        )
      } else if (elm.shape === "polygon") {
        components.push(
          new Cutout({
            shape: "polygon",
            points: elm.points,
          }),
        )
      }
    } else if (elm.type === "pcb_silkscreen_text") {
      const ccwRotation = calculateCcwRotation(
        componentRotation,
        elm.ccw_rotation,
      )
      if (
        (footprinterString?.includes("pinrow") ||
          footprinterString?.includes("headermodule")) &&
        elm.text.includes("PIN")
      ) {
        components.push(
          createPinrowSilkscreenText({
            elm,
            pinLabels: pcbPinLabels ?? pinLabels ?? {},
            layer: elm.layer,
            readableRotation: ccwRotation,
            anchorAlignment: elm.anchor_alignment,
          }),
        )
      } else {
        // Footprinter-generated reference text is a placeholder that should
        // resolve to the component name. A literal from the explicit
        // `silkscreenlabel(...)` footprint option is an intentional custom
        // label (for example a module name) and must be preserved. Other
        // imported footprint text keeps the legacy component-name fallback.
        let text = componentName || elm.text
        if (
          footprinterString?.includes("silkscreenlabel(") &&
          elm.text !== "{REF}" &&
          elm.text !== "{NAME}" &&
          elm.text !== "{REFERENCE}"
        ) {
          text = elm.text
        }
        let pcbX = elm.anchor_position.x
        if (Number.isNaN(pcbX)) {
          pcbX = 0
        }
        const silkscreenText = new SilkscreenText({
          anchorAlignment: elm.anchor_alignment || "center",
          text,
          pcbX,
          pcbY: elm.anchor_position.y,
          pcbRotation: ccwRotation ?? 0,
        })
        silkscreenText._footprinterFontSize = elm.font_size + 0.2
        components.push(silkscreenText)
      }
    } else if (elm.type === "pcb_trace") {
      const pcbTrace = new PcbTrace({ route: elm.route })
      for (const [routeIndex, point] of elm.route.entries()) {
        if (point.route_type !== "via") continue
        if (
          circuitJson.some(
            (via) =>
              via.type === "pcb_via" &&
              via.x === point.x &&
              via.y === point.y &&
              via.layers.includes(point.from_layer) &&
              via.layers.includes(point.to_layer),
          )
        ) {
          pcbTrace._materializedRouteViaIndices.add(routeIndex)
        }
      }
      components.push(pcbTrace)
    } else if (elm.type === "pcb_via") {
      const via = pcb_via.parse(elm)
      const layers = elm.layers ?? []
      const pcbVia = new PcbVia({
        pcbX: elm.x,
        pcbY: elm.y,
        holeDiameter: elm.hole_diameter,
        outerDiameter: elm.outer_diameter,
        fromLayer: elm.from_layer ?? layers[0],
        toLayer: elm.to_layer ?? layers[layers.length - 1],
        layers,
        netIsAssignable: elm.net_is_assignable,
        tentedOnTop: via.tented_on_top,
        tentedOnBottom: via.tented_on_bottom,
      })
      pcbVia._importedPcbTraceId = elm.pcb_trace_id
      components.push(pcbVia)
    } else if (elm.type === "pcb_silkscreen_rect") {
      components.push(
        new SilkscreenRect({
          pcbX: elm.center.x,
          pcbY: elm.center.y,
          width: elm.width,
          height: elm.height,
          layer: elm.layer,
          strokeWidth: elm.stroke_width,
          filled: elm.is_filled,
          cornerRadius: elm.corner_radius,
        }),
      )
    } else if (elm.type === "pcb_silkscreen_circle") {
      components.push(
        new SilkscreenCircle({
          pcbX: elm.center.x,
          pcbY: elm.center.y,
          radius: elm.radius,
          layer: elm.layer,
          strokeWidth: elm.stroke_width,
        }),
      )
    } else if (elm.type === "pcb_silkscreen_line") {
      components.push(
        new SilkscreenLine({
          x1: elm.x1,
          y1: elm.y1,
          x2: elm.x2,
          y2: elm.y2,
          layer: elm.layer,
          strokeWidth: elm.stroke_width,
        }),
      )
    } else if (elm.type === "pcb_fabrication_note_text") {
      components.push(
        new FabricationNoteText({
          pcbX: elm.anchor_position.x,
          pcbY: elm.anchor_position.y,
          text: elm.text,
          fontSize: elm.font_size,
          anchorAlignment: elm.anchor_alignment,
          color: elm.color,
          font: elm.font,
          layer: elm.layer,
          pcbRotation: elm.ccw_rotation,
        }),
      )
    } else if (elm.type === "pcb_fabrication_note_dimension") {
      components.push(
        new FabricationNoteDimension({
          from: elm.from,
          to: elm.to,
          text: elm.text,
          offset: elm.offset_distance ?? elm.offset,
          offsetDirection: elm.offset_direction,
          font: elm.font,
          fontSize: elm.font_size,
          color: elm.color,
          arrowSize: elm.arrow_size,
          layer: elm.layer,
        }),
      )
    } else if (elm.type === "pcb_fabrication_note_path") {
      components.push(
        new FabricationNotePath({
          route: elm.route,
          strokeWidth: elm.stroke_width,
          color: elm.color,
          isFilled: elm.is_filled,
          hasStroke: elm.has_stroke,
          layer: elm.layer,
        }),
      )
    } else if (elm.type === "pcb_fabrication_note_rect") {
      components.push(
        new FabricationNoteRect({
          pcbX: elm.center.x,
          pcbY: elm.center.y,
          width: elm.width,
          height: elm.height,
          strokeWidth: elm.stroke_width,
          isFilled: elm.is_filled,
          color: elm.color,
          layer: elm.layer,
          cornerRadius: elm.corner_radius,
          hasStroke: elm.has_stroke,
          isStrokeDashed: elm.is_stroke_dashed,
        }),
      )
    } else if (elm.type === "pcb_note_dimension") {
      components.push(
        new PcbNoteDimension({
          from: elm.from,
          to: elm.to,
          text: elm.text,
          offset: elm.offset_distance,
          offsetDirection: elm.offset_direction,
          font: elm.font,
          fontSize: elm.font_size,
          color: elm.color,
          arrowSize: elm.arrow_size,
          layer: elm.layer,
        }),
      )
    } else if (elm.type === "pcb_note_text") {
      components.push(
        new PcbNoteText({
          pcbX: elm.anchor_position.x,
          pcbY: elm.anchor_position.y,
          text: elm.text ?? "",
          fontSize: elm.font_size,
          anchorAlignment: elm.anchor_alignment,
          color: elm.color,
          font: elm.font,
        }),
      )
    } else if (elm.type === "pcb_note_rect") {
      components.push(
        new PcbNoteRect({
          pcbX: elm.center.x,
          pcbY: elm.center.y,
          width: elm.width,
          height: elm.height,
          strokeWidth: elm.stroke_width,
          isFilled: elm.is_filled,
          color: elm.color,
          cornerRadius: elm.corner_radius,
          hasStroke: elm.has_stroke,
          isStrokeDashed: elm.is_stroke_dashed,
        }),
      )
    } else if (elm.type === "pcb_note_path") {
      components.push(
        new PcbNotePath({
          route: elm.route,
          strokeWidth: elm.stroke_width,
          color: elm.color,
        }),
      )
    } else if (elm.type === "pcb_note_line") {
      components.push(
        new PcbNoteLine({
          x1: elm.x1,
          y1: elm.y1,
          x2: elm.x2,
          y2: elm.y2,
          strokeWidth: elm.stroke_width,
          color: elm.color,
          isDashed: elm.is_dashed,
        }),
      )
    } else if (elm.type === "pcb_courtyard_rect") {
      components.push(
        new CourtyardRect({
          pcbX: elm.center.x,
          pcbY: elm.center.y,
          width: elm.width,
          height: elm.height,
          pcbRotation: elm.ccw_rotation,
          layer: elm.layer,
        }),
      )
    } else if (elm.type === "pcb_courtyard_circle") {
      components.push(
        new CourtyardCircle({
          pcbX: elm.center.x,
          pcbY: elm.center.y,
          radius: elm.radius,
          layer: elm.layer,
        }),
      )
    } else if (elm.type === "pcb_courtyard_outline") {
      // Older KiCad imports store one courtyard edge per record. The props API
      // requires a complete polygon; emit each joined loop only at its first edge.
      const outline =
        elm.outline.length === 2 ? joinedCourtyards.get(elm) : elm.outline
      if (!outline) continue
      components.push(
        new CourtyardOutline({
          outline,
          layer: elm.layer,
        }),
      )
    } else if (elm.type === "schematic_line") {
      addSchematicPrimitive(
        elm,
        new SchematicLine({
          x1: elm.x1,
          y1: elm.y1,
          x2: elm.x2,
          y2: elm.y2,
          strokeWidth: optional(elm.stroke_width),
          color: elm.color,
          isDashed: elm.is_dashed,
        }),
      )
    } else if (elm.type === "schematic_rect") {
      addSchematicPrimitive(
        elm,
        new SchematicRect({
          schX: elm.center.x,
          schY: elm.center.y,
          width: elm.width,
          height: elm.height,
          rotation: elm.rotation,
          strokeWidth: optional(elm.stroke_width),
          color: elm.color,
          isFilled: elm.is_filled,
          fillColor: elm.fill_color,
          isDashed: elm.is_dashed,
        }),
      )
    } else if (elm.type === "schematic_circle") {
      addSchematicPrimitive(
        elm,
        new SchematicCircle({
          center: elm.center,
          radius: elm.radius,
          strokeWidth: optional(elm.stroke_width),
          color: elm.color,
          isFilled: elm.is_filled,
          fillColor: elm.fill_color,
          isDashed: elm.is_dashed,
        }),
      )
    } else if (elm.type === "schematic_arc") {
      addSchematicPrimitive(
        elm,
        new SchematicArc({
          center: elm.center,
          radius: elm.radius,
          startAngleDegrees: elm.start_angle_degrees,
          endAngleDegrees: elm.end_angle_degrees,
          direction: elm.direction,
          strokeWidth: optional(elm.stroke_width),
          color: elm.color,
          isDashed: elm.is_dashed,
        }),
      )
    } else if (elm.type === "schematic_text") {
      addSchematicPrimitive(
        elm,
        new SchematicText({
          schX: elm.position.x,
          schY: elm.position.y,
          text: elm.text,
          fontSize: elm.font_size,
          anchor: elm.anchor,
          color: elm.color,
          schRotation: elm.rotation,
        }),
      )
    } else if (elm.type === "schematic_path") {
      addSchematicPrimitive(
        elm,
        new SchematicPath({
          points: elm.points,
          strokeWidth: optional(elm.stroke_width),
          strokeColor: elm.stroke_color,
          dashLength: elm.dash_length,
          dashGap: elm.dash_gap,
          isFilled: elm.is_filled,
          fillColor: elm.fill_color,
        }),
      )
    } else if (elm.type === "schematic_port") {
      const schematicComponentId = elm.schematic_component_id
      if (typeof schematicComponentId !== "string") continue

      const schematicComponent =
        schematicComponentsByImportedId.get(schematicComponentId)
      const schematicSymbolId = schematicComponent?.schematic_symbol_id
      let parentSymbol: SymbolComponent | undefined
      if (typeof schematicSymbolId === "string") {
        parentSymbol = schematicSymbolsByImportedId.get(schematicSymbolId)
      }

      if (
        parentSymbol &&
        schematicComponent?.is_box_with_pins === true &&
        elm.center &&
        elm.side_of_component
      ) {
        const distance = elm.distance_from_component_edge!
        const facingDirection = getFacingDirectionFromSide(
          elm.side_of_component,
        )
        if (!facingDirection) continue

        const directionVector = getUnitVectorFromDirection(facingDirection)
        let stemDirection = -1
        if (elm.facing_direction === facingDirection) {
          stemDirection = 1
        }
        const portCenter = {
          x: elm.center.x + directionVector.x * distance * stemDirection,
          y: elm.center.y + directionVector.y * distance * stemDirection,
        }

        const sourcePort = sourcePortsByImportedId.get(elm.source_port_id)
        const aliases = Array.from(
          new Set(
            [
              elm.display_pin_label,
              sourcePort?.name,
              ...(sourcePort?.port_hints ?? []),
            ].filter(
              (alias): alias is string =>
                typeof alias === "string" && alias.length > 0,
            ),
          ),
        )

        let fallbackPortName = elm.schematic_port_id
        if (elm.pin_number) {
          fallbackPortName = `pin${elm.pin_number}`
        }
        const portName = aliases[0] ?? elm.source_port_id ?? fallbackPortName

        parentSymbol.add(
          new Port({
            pinNumber: elm.pin_number,
            name: portName,
            aliases,
            schX: elm.center.x,
            schY: elm.center.y,
            direction: facingDirection,
          }),
        )

        let strokeWidth: number | undefined
        if (typeof schematicSymbolId === "string") {
          strokeWidth = optional(
            schematicStrokeWidthBySymbolId.get(schematicSymbolId),
          )
        }
        parentSymbol.add(
          new SchematicLine({
            x1: elm.center.x,
            y1: elm.center.y,
            x2: portCenter.x,
            y2: portCenter.y,
            strokeWidth,
            isDashed: false,
          }),
        )
      }
    }
  }
  for (const aperture of circuitJson) {
    if (aperture.type !== "pcb_solder_paste") continue
    const smtPad = aperture.pcb_smtpad_id
      ? importedSmtPads.get(aperture.pcb_smtpad_id)
      : undefined
    if (
      aperture.shape === "circle" ||
      aperture.shape === "rect" ||
      aperture.shape === "rotated_rect" ||
      aperture.shape === "pill" ||
      aperture.shape === "rotated_pill"
    ) {
      components.push(SolderPaste.fromCircuitJson(aperture, smtPad))
    }
  }
  if (preserveAuthoredSolderPaste) {
    for (const primitive of components) {
      if (primitive instanceof PlatedHole) primitive._preserveSolderPaste = true
    }
  }
  return components
}
