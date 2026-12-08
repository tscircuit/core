import { assemblyCableBranchProps } from "@tscircuit/props"
import { PrimitiveComponent } from "../base-components/PrimitiveComponent"
import { AssemblyCableWire } from "./AssemblyCableWire"

/** One leg of its parent branched assembly.cable. The cable emits the record. */
export class AssemblyCableBranch extends PrimitiveComponent<
  typeof assemblyCableBranchProps
> {
  get config() {
    return {
      componentName: "AssemblyCableBranch",
      zodProps: assemblyCableBranchProps,
    }
  }

  override doInitialAssignNameToUnnamedComponents(): void {}

  doInitialSourceRender(): void {
    if (this.parent?.componentName !== "AssemblyCable")
      throw new Error("assembly.cablebranch must belong to an assembly.cable")
    if (this.children.some((child) => !(child instanceof AssemblyCableWire)))
      throw new Error(
        "assembly.cablebranch can contain only assembly.cablewire children",
      )
  }

  onPropsChange(): void {
    this.parent?._markDirty("CadModelRender")
    this.parent?._markDirty("CadAssemblyBomRender")
  }
}
