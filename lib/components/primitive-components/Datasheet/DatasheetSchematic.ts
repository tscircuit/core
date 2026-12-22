import { datasheetSchematicProps } from "@tscircuit/props"
import type {
  DatasheetBlockSchematic,
  DatasheetSchematicElement,
} from "circuit-json"
import { PrimitiveComponent } from "../../base-components/PrimitiveComponent"
import {
  childPosition,
  getDatasheetBlockPlacement,
  type DatasheetBlockPlacement,
} from "./datasheet-block"
import { DatasheetSchematicCircuit } from "./DatasheetSchematicCircuit"

export class DatasheetSchematic extends PrimitiveComponent<
  typeof datasheetSchematicProps
> {
  static readonly handlesOwnChildren = true
  datasheetBlock: DatasheetBlockPlacement | null = null
  private elements: DatasheetSchematicElement[] = []
  private pendingCircuit?: DatasheetSchematicCircuit
  private figureError?: Error

  get config() {
    return {
      componentName: "datasheet.schematic",
      zodProps: datasheetSchematicProps,
    }
  }

  override doInitialAssignNameToUnnamedComponents() {}

  doInitialSourceGroupRender() {
    this.parent?._markDirty?.("SourceGroupRender")
    const circuit = new DatasheetSchematicCircuit(this._parsedProps)
    circuit.render()
    if (circuit.isDoneRendering()) {
      this.elements = circuit.collectElements()
      return
    }
    this.pendingCircuit = circuit
    this._queueAsyncEffect("render datasheet schematic", async () => {
      try {
        await circuit.renderUntilSettled()
        if (this.pendingCircuit === circuit)
          this.elements = circuit.collectElements()
      } catch (error) {
        if (this.pendingCircuit === circuit)
          this.figureError =
            error instanceof Error ? error : new Error(String(error))
      }
      if (this.pendingCircuit === circuit) {
        this.pendingCircuit = undefined
        this._markDirty("SourceRender")
      }
    })
  }

  updateSourceGroupRender() {
    this.removeSourceGroupRender()
    this.doInitialSourceGroupRender()
  }

  removeSourceGroupRender() {
    this.parent?._markDirty?.("SourceGroupRender")
    this.pendingCircuit = undefined
    this.figureError = undefined
    this.elements = []
  }

  doInitialSourceRender() {
    if (this.figureError) throw this.figureError
    if (this.pendingCircuit) return
    const block = getDatasheetBlockPlacement(this)
    const { db } = this.root!
    const { id, position, region } = block
    if (region) db.datasheet_block_region.insert(region)
    const props = this._parsedProps
    const schematic: DatasheetBlockSchematic = {
      ...position,
      type: "datasheet_block_schematic",
      datasheet_block_schematic_id: id,
      alt: props.alt,
      caption: props.caption,
      size: props.size,
      aspect_ratio: props.aspectRatio,
      label_weight: props.labelWeight,
      viewport_min_x: props.viewport?.minX,
      viewport_min_y: props.viewport?.minY,
      viewport_max_x: props.viewport?.maxX,
      viewport_max_y: props.viewport?.maxY,
    }
    db.datasheet_block_schematic.insert(schematic)
    for (const [order, element] of this.elements.entries()) {
      const row = {
        ...childPosition(block, order),
        datasheet_block_schematic_element_id: id + "/element/" + order,
        element:
          props.showComponentValues === false &&
          element.type === "schematic_component"
            ? { ...element, symbol_display_value: undefined }
            : element,
      }
      db.datasheet_block_schematic_element.insert(row)
    }
  }

  updateSourceRender() {
    this.removeSourceRender()
    this.doInitialSourceRender()
  }

  removeSourceRender() {
    if (!this.datasheetBlock) return
    const { db } = this.root!
    const { id, region } = this.datasheetBlock
    for (const row of db.datasheet_block_schematic_element.list({
      parent_datasheet_block_id: id,
    }))
      db.datasheet_block_schematic_element.delete(
        row.datasheet_block_schematic_element_id,
      )
    db.datasheet_block_schematic.delete(id)
    if (region)
      db.datasheet_block_region.delete(region.datasheet_block_region_id)
  }
}
