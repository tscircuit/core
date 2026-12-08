import {
  getCableDefinition,
  parseConnectorString,
  type CableConnector,
} from "@tscircuit/cableprinter"
import type { CadCable, CadCableBranch, Point3 } from "circuit-json"
import type { AssemblyCable } from "./AssemblyCable"
import { AssemblyCableBranch } from "./AssemblyCableBranch"
import type { AssemblyCableWire } from "./AssemblyCableWire"
import { inferAssemblyCablePath } from "./infer-assembly-cable-path"
import {
  resolveAssemblyCableEndpoint,
  type AssemblyCableEndpoint,
} from "./resolve-assembly-cable-endpoint"
import type { ResolvedAssemblyCableWire } from "./resolve-assembly-cable-wires"

export interface ResolvedAssemblyBranchedCable {
  cable: Omit<CadCable, "type" | "cad_cable_id">
  /** In authored order, each with its wires in from-pin order. */
  branches: {
    record: Omit<
      CadCableBranch,
      "type" | "cad_cable_branch_id" | "cad_cable_id"
    >
    wires: ResolvedAssemblyCableWire[]
  }[]
}

/** Paired with resolveAssemblyCable's wireExitDepth. */
const wireExitDepth = (connector: CableConnector) =>
  connector.bodyDepth +
  (connector.kind === "usb_c_plug" ? connector.shellDepth : 0)

const wireExit = (
  endpoint: AssemblyCableEndpoint,
  connector: CableConnector,
) => {
  const depth = wireExitDepth(connector)
  return {
    x: endpoint.position.x + endpoint.direction.x * depth,
    y: endpoint.position.y + endpoint.direction.y * depth,
    z: endpoint.position.z + endpoint.direction.z * depth,
  }
}

/** Props that describe a single far end, which a branched cable does not have. */
const TWO_ENDED_PROPS = [
  "to",
  "toConnectorName",
  "model",
  "standard",
  "length",
  "lengthTolerance",
  "waypoints",
] as const

/** A cable whose from connector fans out to one connector per
 * assembly.cablebranch child. Every end states its own connector, so the ends
 * may differ in family and contact count. Each leg is routed on its own from
 * the shared wire exit.
 */
export function resolveAssemblyBranchedCable(
  cable: AssemblyCable,
): ResolvedAssemblyBranchedCable {
  const props = cable._parsedProps
  const label = `assembly.cable "${cable.name}"`
  if (cable.children.some((child) => !(child instanceof AssemblyCableBranch)))
    throw new Error(
      `${label} mixes assembly.cablebranch with other children; put each assembly.cablewire inside the branch it runs to`,
    )
  const branches = cable.children as AssemblyCableBranch[]
  if (branches.length < 2)
    throw new Error(
      `${label} needs at least two assembly.cablebranch children; write a single far end with to= instead`,
    )
  for (const prop of TWO_ENDED_PROPS)
    if (props[prop] !== undefined)
      throw new Error(
        `${label} has assembly.cablebranch children, so ${prop} belongs on each branch, not on the cable`,
      )

  const resolveEnd = (selector: string, model: string | undefined) => {
    const explicit = model ? parseConnectorString(model) : undefined
    const endpoint = resolveAssemblyCableEndpoint(cable, selector, explicit)
    if (explicit) return { endpoint, connector: explicit, definition: model! }
    const inferred = getCableDefinition(endpoint.cableInput!)
    const connector = inferred.connectorA
    return {
      endpoint,
      connector,
      definition:
        "pinCount" in connector
          ? `${inferred.standard}_pins${connector.pinCount}`
          : inferred.standard,
    }
  }
  const from = resolveEnd(props.from, props.fromConnectorModel)
  const fromExit = wireExit(from.endpoint, from.connector)

  const checkPins = (
    end: string,
    connector: CableConnector,
    pins: number[],
    pinProp: "fromPin" | "toPin",
  ) => {
    if (!("pinCount" in connector))
      throw new Error(`${label} has wires, but ${end} has no numbered contacts`)
    const used = new Set<number>()
    for (const pin of pins) {
      if (pin > connector.pinCount)
        throw new Error(
          `${label} wire uses ${pinProp}=${pin}, but ${end} has ${connector.pinCount} contacts`,
        )
      if (used.has(pin))
        throw new Error(
          `${label} lands two wires on ${pinProp}=${pin} of ${end}`,
        )
      used.add(pin)
    }
  }
  const wiresOf = (branch: AssemblyCableBranch) =>
    branch.children as AssemblyCableWire[]
  checkPins(
    "its from connector",
    from.connector,
    branches.flatMap((branch) =>
      wiresOf(branch).map((wire) => wire._parsedProps.fromPin),
    ),
    "fromPin",
  )

  const seen = new Set([from.endpoint.sourceComponentId])
  const resolved = branches.map((branch, index) => {
    const branchProps = branch._parsedProps
    const name =
      branchProps.name ?? branchProps.toConnectorName ?? `#${index + 1}`
    const to = resolveEnd(branchProps.to, branchProps.connectorModel)
    if (seen.has(to.endpoint.sourceComponentId))
      throw new Error(
        `${label} branch "${name}" must end at an endpoint no other end of the cable uses`,
      )
    seen.add(to.endpoint.sourceComponentId)
    const wires = wiresOf(branch)
    if (!wires.length)
      throw new Error(
        `${label} branch "${name}" has no assembly.cablewire children`,
      )
    checkPins(
      `branch "${name}"`,
      to.connector,
      wires.map((wire) => wire._parsedProps.toPin),
      "toPin",
    )
    if (
      props.breakoutDistance !== undefined &&
      branchProps.length !== undefined &&
      branchProps.length <= props.breakoutDistance
    )
      throw new Error(
        `${label} branch "${name}" length must be longer than the cable's breakoutDistance; it is measured from the from connector`,
      )
    const path: Point3[] = inferAssemblyCablePath({
      from: fromExit,
      to: wireExit(to.endpoint, to.connector),
      fromDirection: from.endpoint.direction,
      toDirection: to.endpoint.direction,
    })
    return {
      record: {
        to_source_component_id: to.endpoint.sourceComponentId,
        to_connector_pin1_position: to.endpoint.pin1Position,
        to_connector_cableprinter_string: to.definition,
        to_connector_name: branchProps.toConnectorName,
        // Build specifications are authored, never measured from the route.
        nominal_length: branchProps.length,
        length_tolerance: branchProps.lengthTolerance,
        path,
      },
      wires: wires
        .map((wire) => ({
          from_pin_number: wire._parsedProps.fromPin,
          to_pin_number: wire._parsedProps.toPin,
          color: wire._parsedProps.color,
          wire_awg: wire._parsedProps.awg ?? props.wireAwg,
          name: wire._parsedProps.name,
        }))
        .sort((a, b) => a.from_pin_number - b.from_pin_number),
    }
  })

  return {
    cable: {
      name: cable.name!,
      from_source_component_id: from.endpoint.sourceComponentId,
      from_connector_pin1_position: from.endpoint.pin1Position,
      from_connector_name: props.fromConnectorName,
      from_connector_cableprinter_string: from.definition,
      breakout_distance: props.breakoutDistance,
      breakout_distance_tolerance: props.breakoutDistanceTolerance,
    },
    branches: resolved,
  }
}
