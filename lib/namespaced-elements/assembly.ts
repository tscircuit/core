import type {
  AssemblyDrawingExplosionViewProps,
  AssemblyDrawingStageProps,
  AssemblyDrawingPartLabelProps,
  AssemblyDrawingNoteProps,
  AssemblyDrawingDimensionProps,
  AssemblyDrawingPageProps,
  AssemblyDrawingPartViewProps,
  AssemblyDrawingTitleBlockProps,
  AssemblyDrawingHarnessViewProps,
  AssemblyDrawingWiringTableProps,
  AssemblyDrawingBomTableProps,
  AssemblyCableWireProps,
  AssemblyExplosionStagePropsInput,
  AssemblyExplosionMovePropsInput,
  AssemblyCablePropsInput,
  AssemblyBoltPropsInput,
  AssemblyDevicePropsInput,
  AssemblyMotorPropsInput,
  AssemblyPartPropsInput,
  AssemblyReferenceSurfacePropsInput,
  AssemblyPrintedPartPropsInput,
  AssemblyScreenPropsInput,
  AssemblyStickerPropsInput,
  AssemblySubassemblyPropsInput,
} from "@tscircuit/props"
import type { ReactElement, ReactNode } from "react"
import type {
  CadExplosionContactAnnotation,
  CadGeometryStateModel,
  ExplosionGeometryStateTransition,
} from "../assembly-explosion/collision/types"
import { createNamespacedElement } from "./create-namespaced-element"

export type AuthoredGeometryStateSpec =
  | ReactElement
  | (CadGeometryStateModel & {
      jscad?: ReactElement | unknown
      stlUrl?: string
      objUrl?: string
      mtlUrl?: string
      gltfUrl?: string
      glbUrl?: string
      stepUrl?: string
      wrlUrl?: string
      threeMfUrl?: string
    })

export interface AssemblyDeviceJsxProps extends AssemblyDevicePropsInput {
  children?: ReactNode
}

export interface AssemblyScreenJsxProps extends AssemblyScreenPropsInput {}

export interface AssemblyMotorJsxProps extends AssemblyMotorPropsInput {}

export interface AssemblyPartJsxProps extends AssemblyPartPropsInput {
  geometryStates?: Record<string, AuthoredGeometryStateSpec>
}

export interface AssemblyPrintedPartJsxProps
  extends AssemblyPrintedPartPropsInput {
  children?: ReactNode
  geometryStates?: Record<string, AuthoredGeometryStateSpec>
}

export interface AssemblyExplosionStageJsxProps
  extends AssemblyExplosionStagePropsInput {
  displayName?: string
  instructions?: string
  geometryState?: string | Record<string, string>
  stateTransitions?: ExplosionGeometryStateTransition[]
  contactAnnotations?: CadExplosionContactAnnotation[]
}

export interface AssemblyExplosionMoveJsxProps
  extends AssemblyExplosionMovePropsInput {
  geometryState?: string | Record<string, string>
  stateTransitions?: ExplosionGeometryStateTransition[]
  contactAnnotations?: CadExplosionContactAnnotation[]
}

export interface AssemblySubassemblyJsxProps
  extends AssemblySubassemblyPropsInput {}
export type AssemblyCadAssemblyJsxProps = AssemblySubassemblyJsxProps

export interface AssemblyCableJsxProps extends AssemblyCablePropsInput {
  children?: ReactNode
}

export const assembly = {
  drawing: {
    explosionview: createNamespacedElement<AssemblyDrawingExplosionViewProps>(
      "assembly.drawing.explosionview",
    ),
    stage: createNamespacedElement<AssemblyDrawingStageProps>(
      "assembly.drawing.stage",
    ),
    partlabel: createNamespacedElement<AssemblyDrawingPartLabelProps>(
      "assembly.drawing.partlabel",
    ),
    note: createNamespacedElement<AssemblyDrawingNoteProps>(
      "assembly.drawing.note",
    ),

    dimension: createNamespacedElement<AssemblyDrawingDimensionProps>(
      "assembly.drawing.dimension",
    ),
    page: createNamespacedElement<AssemblyDrawingPageProps>(
      "assembly.drawing.page",
    ),
    partview: createNamespacedElement<AssemblyDrawingPartViewProps>(
      "assembly.drawing.partview",
    ),
    titleblock: createNamespacedElement<AssemblyDrawingTitleBlockProps>(
      "assembly.drawing.titleblock",
    ),
    harnessview: createNamespacedElement<AssemblyDrawingHarnessViewProps>(
      "assembly.drawing.harnessview",
    ),
    wiringtable: createNamespacedElement<AssemblyDrawingWiringTableProps>(
      "assembly.drawing.wiringtable",
    ),
    bomtable: createNamespacedElement<AssemblyDrawingBomTableProps>(
      "assembly.drawing.bomtable",
    ),
  },
  explosion: {
    stage: createNamespacedElement<AssemblyExplosionStageJsxProps>(
      "assembly.explosion.stage",
    ),
    move: createNamespacedElement<AssemblyExplosionMoveJsxProps>(
      "assembly.explosion.move",
    ),
  },
  referencesurface: createNamespacedElement<AssemblyReferenceSurfacePropsInput>(
    "assembly.referencesurface",
  ),
  bolt: createNamespacedElement<AssemblyBoltPropsInput>("assembly.bolt"),
  part: createNamespacedElement<AssemblyPartJsxProps>("assembly.part"),
  cable: createNamespacedElement<AssemblyCableJsxProps>("assembly.cable"),
  cablewire:
    createNamespacedElement<AssemblyCableWireProps>("assembly.cablewire"),
  printedpart: createNamespacedElement<AssemblyPrintedPartJsxProps>(
    "assembly.printedpart",
  ),
  motor: createNamespacedElement<AssemblyMotorJsxProps>("assembly.motor"),
  subassembly: createNamespacedElement<AssemblySubassemblyJsxProps>(
    "assembly.subassembly",
  ),
  cadassembly: createNamespacedElement<AssemblySubassemblyJsxProps>(
    "assembly.cadassembly",
  ),
  device: createNamespacedElement<AssemblyDeviceJsxProps>("assembly.device"),
  screen: createNamespacedElement<AssemblyScreenJsxProps>("assembly.screen"),
  sticker:
    createNamespacedElement<AssemblyStickerPropsInput>("assembly.sticker"),
} as const
