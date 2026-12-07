import { datasheetPinStateProps } from "@tscircuit/props"
import { PrimitiveComponent } from "../../base-components/PrimitiveComponent"
export class DatasheetPinState extends PrimitiveComponent<
  typeof datasheetPinStateProps
> {
  get config() {
    return {
      componentName: "DatasheetPinState",
      zodProps: datasheetPinStateProps,
    }
  }
  override doInitialAssignNameToUnnamedComponents() {}
  doInitialSourceRender() {
    if (!this.root?.isDatasheetSchematic)
      throw new Error("Place ds.pinstate inside ds.schematic")
  }
}
