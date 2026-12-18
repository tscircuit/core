import { pcb_manual_edit_conflict_warning } from "circuit-json"
import type { PrimitiveComponent } from "lib/components/base-components/PrimitiveComponent"
import type { Renderable } from "lib/components/base-components/Renderable"
import {
  type MountedFace,
  analyzeIcPin1SilkscreenMark,
} from "lib/utils/pcb/check-ic-pin1-silkscreen-mark"
import type { NormalComponent } from "./NormalComponent"

type Pin1MarkOption = boolean | "auto" | "dot" | "none" | undefined

const SILKSCREEN_COMPONENT_NAMES = new Set([
  "SilkscreenCircle",
  "SilkscreenPath",
  "SilkscreenLine",
  "SilkscreenRect",
  "SilkscreenText",
  "SilkscreenGraphic",
])

const EXPLICIT_PIN1_NAME_REGEX =
  /(?:^|[._-])pin[_-]?1(?:$|[._-])|pin[_-]?marker/i

const formatCoordMm = (value: number): string => {
  const normalized = Object.is(value, -0) || Math.abs(value) < 1e-9 ? 0 : value
  return normalized.toFixed(2)
}

const getPrimitiveRenderedLayers = (
  primitive: PrimitiveComponent,
  db: NonNullable<NormalComponent["root"]>["db"],
): Set<string> => {
  const layers = new Set<string>()
  const anyPrim = primitive as PrimitiveComponent & {
    pcb_silkscreen_circle_id?: string | null
    pcb_silkscreen_path_id?: string | null
    pcb_silkscreen_path_ids?: string[]
    pcb_silkscreen_line_id?: string | null
    pcb_silkscreen_rect_id?: string | null
    pcb_silkscreen_text_ids?: string[]
    pcb_silkscreen_graphic_id?: string | null
    pcb_silkscreen_graphic_ids?: string[]
  }

  if (anyPrim.pcb_silkscreen_circle_id) {
    const elm = db.pcb_silkscreen_circle.get(anyPrim.pcb_silkscreen_circle_id)
    if (elm?.layer) layers.add(elm.layer)
  }
  if (anyPrim.pcb_silkscreen_path_id) {
    const elm = db.pcb_silkscreen_path.get(anyPrim.pcb_silkscreen_path_id)
    if (elm?.layer) layers.add(elm.layer)
  }
  for (const id of anyPrim.pcb_silkscreen_path_ids ?? []) {
    const elm = db.pcb_silkscreen_path.get(id)
    if (elm?.layer) layers.add(elm.layer)
  }
  if (anyPrim.pcb_silkscreen_line_id) {
    const elm = db.pcb_silkscreen_line.get(anyPrim.pcb_silkscreen_line_id)
    if (elm?.layer) layers.add(elm.layer)
  }
  if (anyPrim.pcb_silkscreen_rect_id) {
    const elm = db.pcb_silkscreen_rect.get(anyPrim.pcb_silkscreen_rect_id)
    if (elm?.layer) layers.add(elm.layer)
  }
  for (const id of anyPrim.pcb_silkscreen_text_ids ?? []) {
    const elm = db.pcb_silkscreen_text.get(id)
    if (elm?.layer) layers.add(elm.layer)
  }
  if (anyPrim.pcb_silkscreen_graphic_id) {
    const elm = db.pcb_silkscreen_graphic.get(anyPrim.pcb_silkscreen_graphic_id)
    if (elm?.layer) layers.add(elm.layer)
  }
  for (const id of anyPrim.pcb_silkscreen_graphic_ids ?? []) {
    const elm = db.pcb_silkscreen_graphic.get(id)
    if (elm?.layer) layers.add(elm.layer)
  }

  return layers
}

const collectSilkscreenPrimitives = (
  rootNode: Renderable,
  acc: PrimitiveComponent[] = [],
): PrimitiveComponent[] => {
  for (const child of rootNode.children) {
    const prim = child as PrimitiveComponent
    if (SILKSCREEN_COMPONENT_NAMES.has(prim.componentName)) {
      acc.push(prim)
    }
    if (child.children?.length) {
      collectSilkscreenPrimitives(child as Renderable, acc)
    }
  }
  return acc
}

const hasExplicitCustomMarkOnFace = (
  component: NormalComponent,
  face: MountedFace,
): boolean => {
  const { db } = component.root!
  const componentNameLower = (component.name ?? "").toLowerCase()

  // 1. Check silkscreen primitives inside the IC / footprint subtree.
  for (const prim of collectSilkscreenPrimitives(component)) {
    const rawProps = (prim.props ?? {}) as {
      isPin1Mark?: boolean
      isPin1Marker?: boolean
      name?: string
    }
    const isExplicit =
      rawProps.isPin1Mark === true ||
      rawProps.isPin1Marker === true ||
      (typeof rawProps.name === "string" &&
        EXPLICIT_PIN1_NAME_REGEX.test(rawProps.name))
    if (!isExplicit) continue
    if (getPrimitiveRenderedLayers(prim, db).has(face)) {
      return true
    }
  }

  // 2. Check board/subcircuit-level silkscreen primitives explicitly linked to this IC.
  const subcircuit = component.getSubcircuit()
  for (const prim of collectSilkscreenPrimitives(
    subcircuit as unknown as Renderable,
  )) {
    // Skip primitives owned by another NormalComponent unless pin1For names this IC.
    const rawProps = (prim.props ?? {}) as {
      isPin1Mark?: boolean
      isPin1Marker?: boolean
      pin1For?: string
      name?: string
    }
    const normalizedTarget =
      typeof rawProps.pin1For === "string"
        ? rawProps.pin1For.replace(/^\./, "").trim().toLowerCase()
        : ""
    const rawNameLower =
      typeof rawProps.name === "string"
        ? rawProps.name.trim().toLowerCase()
        : ""
    const targetsThisComponent =
      (componentNameLower.length > 0 &&
        normalizedTarget === componentNameLower) ||
      (componentNameLower.length > 0 &&
        rawNameLower.startsWith(`${componentNameLower}_pin1`)) ||
      (componentNameLower.length > 0 &&
        rawNameLower.startsWith(`${componentNameLower}-pin1`))

    if (!targetsThisComponent) continue
    const isExplicit =
      rawProps.isPin1Mark === true ||
      rawProps.isPin1Marker === true ||
      normalizedTarget === componentNameLower ||
      EXPLICIT_PIN1_NAME_REGEX.test(rawNameLower)
    if (!isExplicit) continue
    if (getPrimitiveRenderedLayers(prim, db).has(face)) {
      return true
    }
  }

  return false
}

const resolvePin1MarkOptions = (
  component: NormalComponent,
): {
  isIntentionallyOmitted: boolean
  shouldAutoPlaceDot: boolean
} => {
  const chipRawProps = (component.props ?? {}) as {
    pin1Mark?: Pin1MarkOption
    omitPin1Mark?: boolean
  }
  const footprintChild = component.children.find(
    (c) => c.componentName === "Footprint",
  )
  const footprintRawProps = (footprintChild?.props ?? {}) as {
    pin1Mark?: Pin1MarkOption
    omitPin1Mark?: boolean
  }

  const omitFlag =
    chipRawProps.omitPin1Mark === true ||
    footprintRawProps.omitPin1Mark === true
  const pin1MarkProp =
    chipRawProps.pin1Mark !== undefined
      ? chipRawProps.pin1Mark
      : footprintRawProps.pin1Mark

  const isIntentionallyOmitted =
    omitFlag || pin1MarkProp === false || pin1MarkProp === "none"
  const shouldAutoPlaceDot =
    !isIntentionallyOmitted &&
    (pin1MarkProp === true || pin1MarkProp === "auto" || pin1MarkProp === "dot")

  return { isIntentionallyOmitted, shouldAutoPlaceDot }
}

export const NormalComponent_removePin1SilkscreenMarkWarning = (
  component: NormalComponent,
): void => {
  if (!component.root) return
  const { db } = component.root
  if (component._pin1SilkscreenWarningId) {
    db.pcb_manual_edit_conflict_warning.delete(
      component._pin1SilkscreenWarningId,
    )
    component._pin1SilkscreenWarningId = undefined
  }
  if (component._autoPin1SilkscreenCircleId) {
    db.pcb_silkscreen_circle.delete(component._autoPin1SilkscreenCircleId)
    component._autoPin1SilkscreenCircleId = undefined
  }
}

export const NormalComponent_doInitialPin1SilkscreenMarkWarning = (
  component: NormalComponent,
): void => {
  NormalComponent_removePin1SilkscreenMarkWarning(component)

  if (!component.root || component.root.pcbDisabled) return
  if (
    component.componentName !== "Chip" &&
    component.componentName !== "OpAmp"
  ) {
    return
  }
  if (component.props.doNotPlace) return
  if (!component.pcb_component_id || !component.source_component_id) return

  const placementDrcChecksDisabled =
    component.root.platform?.placementDrcChecksDisabled ??
    component.getInheritedProperty("placementDrcChecksDisabled")
  const drcChecksDisabled =
    component.root.platform?.drcChecksDisabled ??
    component.getInheritedProperty("drcChecksDisabled")

  const { isIntentionallyOmitted, shouldAutoPlaceDot } =
    resolvePin1MarkOptions(component)

  if (
    (placementDrcChecksDisabled || drcChecksDisabled) &&
    !shouldAutoPlaceDot
  ) {
    return
  }
  if (isIntentionallyOmitted) return

  const { db } = component.root
  const pcbComponent = db.pcb_component.get(component.pcb_component_id)
  const sourceComponent = db.source_component.get(component.source_component_id)
  if (!pcbComponent || !sourceComponent) return
  if (pcbComponent.layer !== "top" && pcbComponent.layer !== "bottom") return

  const face: MountedFace = pcbComponent.layer
  const hasExplicitMark = hasExplicitCustomMarkOnFace(component, face)
  const subcircuit = component.getSubcircuit()
  const subcircuitCircuitJson = db
    .subtree({ subcircuit_id: subcircuit?.subcircuit_id })
    .toArray()

  const analysis = analyzeIcPin1SilkscreenMark({
    circuitJson: subcircuitCircuitJson,
    pcbComponent,
    sourceComponent,
    hasExplicitSilkscreenMarkOnFace: hasExplicitMark,
    isIntentionallyOmitted,
  })

  if (analysis.status !== "missing_mark") return

  if (shouldAutoPlaceDot && analysis.candidateDot) {
    const insertedCircle = db.pcb_silkscreen_circle.insert({
      pcb_component_id: pcbComponent.pcb_component_id,
      layer: analysis.candidateDot.layer,
      center: analysis.candidateDot.center,
      radius: analysis.candidateDot.radius,
      stroke_width: analysis.candidateDot.strokeWidth,
      is_filled: true,
      subcircuit_id: subcircuit?.subcircuit_id ?? undefined,
      pcb_group_id: component.getGroup()?.pcb_group_id ?? undefined,
    })
    component._autoPin1SilkscreenCircleId =
      insertedCircle.pcb_silkscreen_circle_id
    return
  }

  if (placementDrcChecksDisabled || drcChecksDisabled) return

  const icName = sourceComponent.name || component.getDisplayName()
  const message = analysis.candidateDot
    ? `IC ${icName} on ${analysis.face} side lacks a pin 1 silkscreen mark on ${analysis.face} silkscreen. Set pin1Mark on ${icName} or place a ${analysis.face} silkscreen dot at (${formatCoordMm(analysis.candidateDot.center.x)}, ${formatCoordMm(analysis.candidateDot.center.y)}) mm (radius ${analysis.candidateDot.radius.toFixed(2)} mm) near pin 1.`
    : `IC ${icName} on ${analysis.face} side lacks a pin 1 silkscreen mark on ${analysis.face} silkscreen, and space near pin 1 is too tight to clear mask openings, neighboring artwork, and the board edge; use an assembly drawing to indicate pin 1 orientation instead.`

  const warning = pcb_manual_edit_conflict_warning.parse({
    type: "pcb_manual_edit_conflict_warning",
    pcb_manual_edit_conflict_warning_id: `pcb_pin1_silkscreen_warning_${pcbComponent.pcb_component_id}`,
    warning_type: "pcb_manual_edit_conflict_warning",
    message,
    pcb_component_id: pcbComponent.pcb_component_id,
    source_component_id: sourceComponent.source_component_id,
    pcb_group_id: component.getGroup()?.pcb_group_id ?? undefined,
    subcircuit_id: subcircuit?.subcircuit_id ?? undefined,
  })

  const insertedWarning = db.pcb_manual_edit_conflict_warning.insert(warning)
  component._pin1SilkscreenWarningId =
    insertedWarning.pcb_manual_edit_conflict_warning_id
}

export const NormalComponent_updatePin1SilkscreenMarkWarning = (
  component: NormalComponent,
): void => {
  NormalComponent_doInitialPin1SilkscreenMarkWarning(component)
}
