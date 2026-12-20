import { datasheetSchematicProps } from "@tscircuit/props"
import type {
  DatasheetBlockSchematic,
  DatasheetBlockSchematicElement,
  DatasheetSchematicElement,
} from "circuit-json"
import { PrimitiveComponent } from "../../base-components/PrimitiveComponent"
import {
  assertDatasheetParent,
  type DatasheetBlockContext,
} from "./datasheet-block"
import { DatasheetSchematicCircuit } from "./DatasheetSchematicCircuit"

function schematicRows(
  documentId: DatasheetBlockSchematic["datasheet_document_id"],
  figureId: DatasheetBlockSchematic["datasheet_block_schematic_id"],
  elements: DatasheetSchematicElement[],
): DatasheetBlockSchematicElement[] {
  return elements.map((element, order) => ({
    type: "datasheet_block_schematic_element",
    datasheet_block_schematic_element_id: figureId + "/element/" + order,
    datasheet_document_id: documentId,
    parent_datasheet_block_id: figureId,
    order,
    element,
  }))
}

export class DatasheetSchematic extends PrimitiveComponent<
  typeof datasheetSchematicProps
> {
  static readonly handlesOwnChildren = true

  get config() {
    return {
      componentName: "datasheet.schematic",
      zodProps: datasheetSchematicProps,
    }
  }

  override doInitialAssignNameToUnnamedComponents() {}

  doInitialSourceRender() {
    assertDatasheetParent(this.parent)
  }

  getDatasheetBlock(context: DatasheetBlockContext): DatasheetBlockSchematic {
    const { id, position, details, pending } = context
    const props = this._parsedProps
    const documentId = position.datasheet_document_id
    const circuit = new DatasheetSchematicCircuit(props)
    circuit.render()
    if (circuit.isDoneRendering()) {
      details.push(...schematicRows(documentId, id, circuit.collectElements()))
    } else {
      // Wait to start asynchronous collection until references are valid.
      pending.push(async () => {
        await circuit.renderUntilSettled()
        return schematicRows(documentId, id, circuit.collectElements())
      })
    }
    return {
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
  }
}
