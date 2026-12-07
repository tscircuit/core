import type { SimpleRouteJson } from "lib/utils/autorouting/SimpleRouteJson"
import { srjPointsReferToSameEndpoint } from "lib/utils/autorouting/compare-srj-points"

/** Hand later net routing the completed pad escape as board-world points in mm
 * (right-handed XY, +X right, +Y up). Preserve physical pads and supplied copper. */
export function syncLocalDogboneExitsWithGlobalConnections({
  fanoutInputSimpleRouteJson,
  fanoutOutputSimpleRouteJson,
  baseSimpleRouteJson,
}: {
  fanoutInputSimpleRouteJson: SimpleRouteJson
  fanoutOutputSimpleRouteJson: SimpleRouteJson
  baseSimpleRouteJson: SimpleRouteJson
}): SimpleRouteJson {
  const outputConnectionByName = new Map(
    fanoutOutputSimpleRouteJson.connections.map((connection) => [
      connection.name,
      connection,
    ]),
  )
  const escapes = fanoutInputSimpleRouteJson.connections.flatMap(
    (connection) => {
      if (
        !connection.netConnectionName ||
        connection.pointsToConnect.length !== 1
      )
        return []
      const outputConnection = outputConnectionByName.get(connection.name)
      if (!outputConnection || outputConnection.pointsToConnect.length !== 1) {
        throw new Error(
          "Local dogbone output must retain its completed escape endpoint",
        )
      }
      return [
        {
          netConnectionName: connection.netConnectionName,
          sourcePoint: connection.pointsToConnect[0],
          exitPoint: outputConnection.pointsToConnect[0],
        },
      ]
    },
  )
  return {
    ...baseSimpleRouteJson,
    connections: baseSimpleRouteJson.connections.map((connection) => {
      const netEscapes = escapes.filter(
        (escape) =>
          connection.name === escape.netConnectionName ||
          connection.netConnectionName === escape.netConnectionName,
      )
      if (netEscapes.length === 0) return connection
      const exitPointIdBySourcePointId = new Map(
        netEscapes.map((escape) => [
          escape.sourcePoint.pointId,
          escape.exitPoint.pointId,
        ]),
      )
      return {
        ...connection,
        pointsToConnect: connection.pointsToConnect.map((point) => {
          const escape = netEscapes.find((escape) =>
            srjPointsReferToSameEndpoint(point, escape.sourcePoint),
          )
          return escape ? { ...escape.exitPoint } : point
        }),
        ...(connection.path
          ? {
              path: connection.path.map(
                (pointId) => exitPointIdBySourcePointId.get(pointId) ?? pointId,
              ),
            }
          : {}),
      }
    }),
  }
}
