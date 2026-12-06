import { assemblyCableWireProps } from "@tscircuit/props"
import { PrimitiveComponent } from "../base-components/PrimitiveComponent"

/** One conductor of an assembly.cable, written directly in a two-ended cable
 * or inside the assembly.cablebranch it runs to. The cable emits the record. */
export class AssemblyCableWire extends PrimitiveComponent<
  typeof assemblyCableWireProps
> {
  get config() {
    return {
      componentName: "AssemblyCableWire",
      zodProps: assemblyCableWireProps,
    }
  }

  override doInitialAssignNameToUnnamedComponents(): void {}

  doInitialSourceRender(): void {
    if (
      this.parent?.componentName !== "AssemblyCable" &&
      this.parent?.componentName !== "AssemblyCableBranch"
    )
      throw new Error(
        "assembly.cablewire must belong to an assembly.cable or assembly.cablebranch",
      )
    if (this.children.length)
      throw new Error("assembly.cablewire cannot contain children")
  }

  onPropsChange(): void {
    const cable =
      this.parent?.componentName === "AssemblyCableBranch"
        ? this.parent.parent
        : this.parent
    cable?._markDirty("CadModelRender")
    cable?._markDirty("CadAssemblyBomRender")
  }
}
