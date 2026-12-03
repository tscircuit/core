import { isValidElement, type ReactElement } from "react"
import { createInstanceFromReactElement } from "lib/fiber/create-instance-from-react-element"
import type { AssemblyDeviceContainer } from "../base-components/is-assembly-device-container"
import { resolveAssemblyModel } from "./resolve-assembly-model"
import { resolveAssemblyPlacement } from "./resolve-assembly-placement"
import { assemblyPrintedPartProps } from "@tscircuit/props"
import { renderToJscadPlan } from "jscad-fiber/headless"
import {
  resolveReferencePlanes,
  type JscadOperation,
  type NamedReferencePlane,
} from "jscad-planner"
import { AssemblyComponent } from "../base-components/AssemblyComponent"
import { renderAssemblyCadModel } from "./render-assembly-cad-model"
import { resolvePrintedPartMounts } from "./resolve-printed-part-mounts"
import { getPartReferenceSurfaces } from "./get-part-reference-surfaces"
import { getAssemblyEulerAngles } from "./get-assembly-euler-angles"
import { renderPartReferenceSurfaces } from "./render-part-reference-surfaces"

export class AssemblyPrintedPart
  extends AssemblyComponent<typeof assemblyPrintedPartProps>
  implements AssemblyDeviceContainer
{
  isAssemblyDeviceContainer = true as const

  private compiledJscadInput?: ReactElement
  private compiledJscad?: {
    geometry: JscadOperation | JscadOperation[]
    referencePlanes: NamedReferencePlane[]
  }

  get config() {
    return {
      componentName: "AssemblyPrintedPart",
      zodProps: assemblyPrintedPartProps,
    }
  }

  /** Part-local, right-handed XYZ in mm. Reference origins are points; normals
   * and X axes are directions. Compilation produces operations, never a mesh.
   */
  get printedPartPlan() {
    if (!this._parsedProps.jscad) return undefined
    if (
      !this.compiledJscad ||
      this.compiledJscadInput !== this._parsedProps.jscad
    ) {
      const { geometry, referencePlanes } = resolveReferencePlanes(
        renderToJscadPlan(this._parsedProps.jscad),
      )
      if (!geometry)
        throw new Error(
          `assembly.printedpart "${this.name}" needs solid geometry in addition to references`,
        )
      this.compiledJscad = { geometry, referencePlanes }
      this.compiledJscadInput = this._parsedProps.jscad
    }
    return this.compiledJscad
  }

  doInitialReactSubtreesRender(): void {
    if (isValidElement(this.props.cadModel))
      this.add(createInstanceFromReactElement(this.props.cadModel))
  }

  doInitialSourceRender(): void {
    this.printedPartPlan
    getPartReferenceSurfaces(this)
    this.source_component_id = this.root!.db.source_component.insert({
      ftype: "printedpart",
      name: this.name,
      color: this._parsedProps.color,
      material: this._parsedProps.material,
    }).source_component_id
  }

  doInitialCadModelRender(): void {
    if (!this.root || this.root.pcbDisabled || !this.source_component_id) return
    renderPartReferenceSurfaces(this)
    const plan = this.printedPartPlan
    if (!plan) {
      let model =
        resolveAssemblyModel(this._parsedProps) ?? this._parsedProps.cadModel
      const placement = resolveAssemblyPlacement(this)
      if (!model || (typeof model === "object" && "type" in model)) return
      if (typeof model === "object" && "jscad" in model) {
        const { geometry } = resolveReferencePlanes(
          model.jscad as JscadOperation | JscadOperation[],
        )
        if (!geometry)
          throw new Error(
            `assembly.printedpart "${this.name}" needs solid geometry in addition to references`,
          )
        model = { ...model, jscad: geometry }
      }
      this.cad_component_id = renderAssemblyCadModel(this, model, placement)
      return
    }
    const { transforms, subcircuitId } = resolvePrintedPartMounts(this)
    const transform = transforms.get(this)!
    // Bake only the part's world orientation into the operation tree. Keeping
    // translation in cad_component.position preserves the authored origin for
    // viewers. Both values use circuit world (+X right, +Y top, +Z above), mm.
    // Decompose the rigid frame using JSCAD rotate's Rz * Ry * Rx convention
    // (paired with jscad-planner resolveReferencePlanes). Emit a standard rotate
    // operation so viewers with older planners need no new matrix operation.
    const angles = getAssemblyEulerAngles(transform)
    // Rotate every independent root in the same part-local frame. A root array
    // is not a valid rotate.shape and must not be collapsed into a boolean union.
    const rotateRoot = (shape: JscadOperation): JscadOperation => ({
      type: "rotate",
      angles,
      shape,
    })
    const rotatedGeometry = Array.isArray(plan.geometry)
      ? plan.geometry.map(rotateRoot)
      : rotateRoot(plan.geometry)
    this.cad_component_id = renderAssemblyCadModel(
      this,
      {
        jscad: rotatedGeometry,
      },
      {
        position: { x: transform[12], y: transform[13], z: transform[14] },
        pcbRotation: 0,
        layer: "top",
        subcircuit_id: subcircuitId,
      },
    )
  }
}
