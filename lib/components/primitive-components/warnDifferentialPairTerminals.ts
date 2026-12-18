import type { SourcePort } from "circuit-json"
import type { DifferentialPair } from "./DifferentialPair"

export const warnDifferentialPairTerminals = ({
  pair,
  property,
  ports,
  isPin,
}: {
  pair: DifferentialPair
  property: "positiveConnection" | "negativeConnection"
  ports: SourcePort[]
  isPin: boolean
}): void => {
  const { db } = pair.root!
  const first = ports[0]
  if (first && !first.source_component_id) {
    throw new Error(
      `Differential pair "${pair.name}" resolved terminal port "${first.source_port_id}" without a source_component_id`,
    )
  }

  const pins = ports
    .map((port) => {
      const name =
        port.source_component_id &&
        db.source_component.get(port.source_component_id)?.name
      if (!name) return port.source_port_id
      return `.${name} > .${port.most_frequently_referenced_by_name ?? port.name}`
    })
    .sort((a, b) => a.localeCompare(b))
  const selector = pair._parsedProps[property]
  const prefix = `Differential pair "${pair.name}" ${property}`
  const description =
    !isPin && pins.length > 2
      ? `${prefix} uses the ambiguous trace name "${selector}": its connection has more than 2 terminal pins`
      : `${prefix}="${selector}" is not point-to-point: expected exactly 2 terminal pins, found ${pins.length}`
  const terminals = pins.length
    ? `: ${new Intl.ListFormat("en-US").format(pins)}`
    : ""
  db.source_property_ignored_warning.insert({
    source_component_id: first?.source_component_id ?? "",
    property_name: property,
    error_type: "source_property_ignored_warning",
    message: `${description}${terminals}.`,
    subcircuit_id: pair.getSubcircuit().subcircuit_id ?? undefined,
  })
}
