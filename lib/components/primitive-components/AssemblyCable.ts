import type {
  CadAssemblyBomItem,
  CadCable,
  CadCableBranch,
  CadCableWire,
} from "circuit-json"
import { assemblyCableProps } from "@tscircuit/props"
import { AssemblyComponent } from "../base-components/AssemblyComponent"
import { AssemblyCableBranch } from "./AssemblyCableBranch"
import {
  getAssemblyBranchedCableBomParts,
  getAssemblyCableBomParts,
  type AssemblyCableBomPart,
} from "./get-assembly-cable-bom-parts"
import {
  resolveAssemblyBranchedCable,
  type ResolvedAssemblyBranchedCable,
} from "./resolve-assembly-branched-cable"
import { resolveAssemblyCable } from "./resolve-assembly-cable"
import {
  resolveAssemblyCableWires,
  type ResolvedAssemblyCableWire,
} from "./resolve-assembly-cable-wires"

/** Fields only one cable form states, cleared when a re-render changes form. */
const FORM_FIELDS = {
  to_source_component_id: undefined,
  to_connector_pin1_position: undefined,
  to_connector_name: undefined,
  cableprinter_string: undefined,
  nominal_length: undefined,
  length_tolerance: undefined,
  path: undefined,
  from_connector_cableprinter_string: undefined,
  breakout_distance: undefined,
  breakout_distance_tolerance: undefined,
} satisfies Partial<CadCable>

export class AssemblyCable extends AssemblyComponent<
  typeof assemblyCableProps
> {
  private cadCableId?: CadCable["cad_cable_id"]
  private cadCableWireIds: CadCableWire["cad_cable_wire_id"][] = []
  private cadCableBranchIds: CadCableBranch["cad_cable_branch_id"][] = []
  /** Derived material lines of a wired cable, with their BOM records. */
  cableBomItems: (AssemblyCableBomPart &
    Pick<CadAssemblyBomItem, "cad_assembly_bom_item_id">)[] = []

  get config() {
    return { componentName: "AssemblyCable", zodProps: assemblyCableProps }
  }

  get cad_cable_id() {
    return this.cadCableId
  }

  /** Emits one end-to-end cable, or one that fans out to a connector per
   * assembly.cablebranch child. */
  private renderCable() {
    const { db } = this.root!
    const branched = this.children.some(
      (child) => child instanceof AssemblyCableBranch,
    )
    // Resolved in full before any record changes, so an invalid cable leaves
    // the previous records in place.
    let resolved: ResolvedAssemblyBranchedCable & {
      /** Wires of a two-ended cable, which belong to no branch. */
      wires: ResolvedAssemblyCableWire[]
    }
    if (branched) {
      resolved = { ...resolveAssemblyBranchedCable(this), wires: [] }
    } else {
      const cable = resolveAssemblyCable(this)
      resolved = {
        cable,
        branches: [],
        wires: resolveAssemblyCableWires(this, cable.cableprinter_string),
      }
    }
    if (this.cadCableId)
      db.cad_cable.update(this.cadCableId, {
        ...FORM_FIELDS,
        ...resolved.cable,
      })
    else this.cadCableId = db.cad_cable.insert(resolved.cable).cad_cable_id
    const cad_cable_id = this.cadCableId
    for (const id of this.cadCableWireIds) db.cad_cable_wire.delete(id)
    for (const id of this.cadCableBranchIds) db.cad_cable_branch.delete(id)
    this.cadCableBranchIds = []
    this.cadCableWireIds = []
    for (const branch of resolved.branches) {
      const { cad_cable_branch_id } = db.cad_cable_branch.insert({
        ...branch.record,
        cad_cable_id,
      })
      this.cadCableBranchIds.push(cad_cable_branch_id)
      for (const wire of branch.wires)
        this.cadCableWireIds.push(
          db.cad_cable_wire.insert({
            ...wire,
            cad_cable_id,
            cad_cable_branch_id,
          }).cad_cable_wire_id,
        )
    }
    for (const wire of resolved.wires)
      this.cadCableWireIds.push(
        db.cad_cable_wire.insert({ ...wire, cad_cable_id }).cad_cable_wire_id,
      )
  }

  doInitialCadModelRender(): void {
    if (!this.root || this.root.pcbDisabled) return
    this.renderCable()
  }

  onPropsChange(): void {
    super.onPropsChange()
    this._markDirty("CadModelRender")
  }

  updateCadModelRender(): void {
    if (!this.root || this.root.pcbDisabled || !this.cadCableId) return
    this.renderCable()
  }

  private removeCableBomItems() {
    for (const item of this.cableBomItems)
      this.root?.db.cad_assembly_bom_item.delete(item.cad_assembly_bom_item_id)
    this.cableBomItems = []
  }

  /** A wired cable is built from parts, so its BOM line gains one child per
   * housing, contact and wire type. An unwired cable stays a single line. */
  doInitialCadAssemblyBomRender(): void {
    super.doInitialCadAssemblyBomRender()
    if (!this.root) return
    const { db } = this.root
    this.removeCableBomItems()
    const cable = this.cadCableId ? db.cad_cable.get(this.cadCableId) : null
    if (!cable || !this.cad_assembly_bom_item_id) return
    const wires = db.cad_cable_wire
      .list()
      .filter((wire) => wire.cad_cable_id === cable.cad_cable_id)
    const branches = this.cadCableBranchIds.map((id) => ({
      record: db.cad_cable_branch.get(id)!,
      wires: wires.filter((wire) => wire.cad_cable_branch_id === id),
    }))
    const parts = branches.length
      ? getAssemblyBranchedCableBomParts(cable, branches)
      : getAssemblyCableBomParts(cable, wires)
    this.cableBomItems = parts.map((part) => ({
      ...part,
      cad_assembly_bom_item_id: db.cad_assembly_bom_item.insert({
        name: part.name,
        quantity: part.quantity,
        parent_cad_assembly_bom_item_id: this.cad_assembly_bom_item_id,
      }).cad_assembly_bom_item_id,
    }))
  }

  removeCadAssemblyBomRender(): void {
    this.removeCableBomItems()
    super.removeCadAssemblyBomRender()
  }
}
