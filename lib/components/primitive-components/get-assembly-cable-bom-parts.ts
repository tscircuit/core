import {
  parseCableString,
  parseConnectorString,
  type CableConnector,
} from "@tscircuit/cableprinter"
import type { CadCable, CadCableBranch } from "circuit-json"
import type { ResolvedAssemblyCableWire } from "./resolve-assembly-cable-wires"

export type AssemblyCableBomRole =
  | "wires"
  | "from_housing"
  | "from_contacts"
  | "to_housing"
  | "to_contacts"
  /** Per branch of a branched cable, by branch index. */
  | `branch_housing_${number}`
  | `branch_contacts_${number}`

export interface AssemblyCableBomPart {
  name: string
  quantity: number
  /** The parts of the cable this line supplies; identical parts share a line. */
  roles: AssemblyCableBomRole[]
}

const formatMm = (value: number) => String(Number(value.toFixed(2)))

function describeConnector(connector: CableConnector) {
  const jst = /^jst_([a-z]+)_housing$/.exec(connector.kind)
  if (jst && "pinCount" in connector) {
    const family = `JST ${jst[1]!.toUpperCase()}`
    return {
      housing: `${family} housing, ${connector.pinCount} position`,
      contact: `${family} crimp contact`,
    }
  }
  const kind = connector.kind.replaceAll("_", " ")
  return { housing: `${kind} connector`, contact: `${kind} contact` }
}

const wireName = (
  wire: ResolvedAssemblyCableWire,
  length: number | undefined,
) =>
  [
    wire.wire_awg === undefined ? "Wire" : `${wire.wire_awg} AWG wire`,
    wire.color,
    length === undefined ? undefined : `${formatMm(length)} mm`,
  ]
    .filter(Boolean)
    .join(", ")

/** Collects parts in first-seen order, merging lines with the same name. */
function createPartsList() {
  const parts: AssemblyCableBomPart[] = []
  return {
    parts,
    add(part: AssemblyCableBomPart) {
      const existing = parts.find((other) => other.name === part.name)
      if (!existing) {
        parts.push(part)
        return
      }
      existing.quantity += part.quantity
      for (const role of part.roles)
        if (!existing.roles.includes(role)) existing.roles.push(role)
    },
  }
}

/** Material breakdown of a wired cable, in parts-list order: wire by gauge
 * and color, then each end's housing and crimp contacts. Wire is counted in
 * cut pieces; contacts are one per wire end. Identical lines are merged.
 */
export function getAssemblyCableBomParts(
  cable: Pick<CadCable, "cableprinter_string" | "nominal_length">,
  wires: ResolvedAssemblyCableWire[],
): AssemblyCableBomPart[] {
  if (!wires.length || !cable.cableprinter_string) return []
  const { parts, add } = createPartsList()
  for (const wire of wires)
    add({
      name: wireName(wire, cable.nominal_length),
      quantity: 1,
      roles: ["wires"],
    })
  const definition = parseCableString(cable.cableprinter_string)
  const from = describeConnector(definition.connectorA)
  const to = describeConnector(definition.connectorB)
  add({ name: from.housing, quantity: 1, roles: ["from_housing"] })
  add({ name: from.contact, quantity: wires.length, roles: ["from_contacts"] })
  add({ name: to.housing, quantity: 1, roles: ["to_housing"] })
  add({ name: to.contact, quantity: wires.length, roles: ["to_contacts"] })
  return parts
}

/** Material breakdown of a branched cable: wire by gauge, color and leg
 * length, the from connector's housing and contacts, then each branch's.
 * Legs of different lengths order different cut lengths of the same wire.
 */
export function getAssemblyBranchedCableBomParts(
  cable: Pick<CadCable, "from_connector_cableprinter_string">,
  branches: {
    record: Pick<
      CadCableBranch,
      "to_connector_cableprinter_string" | "nominal_length"
    >
    wires: ResolvedAssemblyCableWire[]
  }[],
): AssemblyCableBomPart[] {
  const { parts, add } = createPartsList()
  for (const { record, wires } of branches)
    for (const wire of wires)
      add({
        name: wireName(wire, record.nominal_length),
        quantity: 1,
        roles: ["wires"],
      })
  const from = describeConnector(
    parseConnectorString(cable.from_connector_cableprinter_string!),
  )
  add({ name: from.housing, quantity: 1, roles: ["from_housing"] })
  add({
    name: from.contact,
    quantity: branches.reduce((sum, branch) => sum + branch.wires.length, 0),
    roles: ["from_contacts"],
  })
  branches.forEach(({ record, wires }, index) => {
    const to = describeConnector(
      parseConnectorString(record.to_connector_cableprinter_string),
    )
    add({ name: to.housing, quantity: 1, roles: [`branch_housing_${index}`] })
    add({
      name: to.contact,
      quantity: wires.length,
      roles: [`branch_contacts_${index}`],
    })
  })
  return parts
}
