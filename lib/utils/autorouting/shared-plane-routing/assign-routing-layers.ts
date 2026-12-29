import type { SimpleRouteJson, SrjConnectionName } from "../SimpleRouteJson"
import type { RequestGroup } from "./terminals"

export function assignRoutingLayers({
  groups,
  input,
  layers,
}: {
  groups: RequestGroup[]
  input: SimpleRouteJson
  layers: string[]
}): void {
  const byName = new Map<SrjConnectionName, RequestGroup>()
  for (const group of groups) {
    for (const { connection } of group.requests)
      byName.set(connection.name, group)
    group.allowedLayers = layers
  }
  for (const bus of input.buses ?? []) {
    const { allowedLayers } = bus
    if (!allowedLayers || bus.termination?.type === "plane") continue
    for (const name of bus.connectionNames) {
      const group = byName.get(name)
      if (!group?.allowedLayers) continue
      group.allowedLayers = group.allowedLayers.filter((layer) =>
        allowedLayers.includes(layer),
      )
    }
  }
}
