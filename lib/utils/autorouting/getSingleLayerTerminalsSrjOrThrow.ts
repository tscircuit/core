import type {
  SimpleRouteConnection,
  SimpleRouteJson,
  SingleLayerConnectionPoint,
} from "./SimpleRouteJson"

type FixedLayerConnection = Omit<SimpleRouteConnection, "pointsToConnect"> & {
  pointsToConnect: SingleLayerConnectionPoint[]
}

/** Narrow only for routers that require fixed-layer terminals. Do not
 * project a plated port onto an arbitrary layer or mutate the routing input. */
export function getSingleLayerTerminalsSrjOrThrow(
  input: SimpleRouteJson,
  solverName: string,
): Omit<SimpleRouteJson, "connections"> & {
  connections: FixedLayerConnection[]
} {
  const connections = input.connections.map((connection) => ({
    ...connection,
    pointsToConnect: connection.pointsToConnect.map((point) => {
      if (point.layers) {
        throw new Error(`${solverName} requires single-layer terminals`)
      }
      return point
    }),
  }))
  return { ...input, connections }
}
