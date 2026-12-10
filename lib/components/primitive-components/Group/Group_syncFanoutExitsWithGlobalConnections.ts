import type {
  SimpleRouteConnection,
  SimpleRouteDifferentialPair,
  SimpleRouteJson,
  SingleLayerConnectionPoint,
} from "lib/utils/autorouting/SimpleRouteJson"
import {
  srjPointsHaveSameBoardPositionAndLayer,
  srjPointsHaveSamePointId,
  srjPointsReferToSameEndpoint,
} from "lib/utils/autorouting/compare-srj-points"
import type { RoutingPhasePlan } from "./GroupRoutingPhasePlan"
import { connectionIsInRoutingPhase } from "./Group_phasedAutoroutingUtils"

const filterSimpleRouteJsonConnections = (
  simpleRouteJson: SimpleRouteJson,
  shouldIncludeConnection: (connection: SimpleRouteConnection) => boolean,
): SimpleRouteJson => {
  const connections = simpleRouteJson.connections.filter(
    shouldIncludeConnection,
  )
  const includedConnectionNames = new Set(
    connections.map((connection) => connection.name),
  )
  const differentialPairs: SimpleRouteDifferentialPair[] = []
  for (const differentialPair of simpleRouteJson.differentialPairs ?? []) {
    const positiveConnectionIncluded = includedConnectionNames.has(
      differentialPair.connectionNames[0],
    )
    const negativeConnectionIncluded = includedConnectionNames.has(
      differentialPair.connectionNames[1],
    )
    if (positiveConnectionIncluded !== negativeConnectionIncluded) {
      throw new Error(
        `Differential pair "${differentialPair.connectionNames.join("/")}" cannot be split at a breakout boundary`,
      )
    }
    if (positiveConnectionIncluded) differentialPairs.push(differentialPair)
  }

  const buses = (simpleRouteJson.buses ?? [])
    .map((bus) => ({
      ...bus,
      connectionNames: bus.connectionNames.filter((connectionName) =>
        includedConnectionNames.has(connectionName),
      ),
    }))
    .filter((bus) => bus.connectionNames.length > 0)

  return {
    ...simpleRouteJson,
    connections,
    differentialPairs:
      differentialPairs.length > 0 ? differentialPairs : undefined,
    buses: buses.length > 0 ? buses : undefined,
  }
}

const removeCompletedFanoutConnections = (
  simpleRouteJson: SimpleRouteJson,
  routingPcbGroupId: string,
): SimpleRouteJson =>
  filterSimpleRouteJsonConnections(
    simpleRouteJson,
    (connection) => connection.routingPcbGroupId !== routingPcbGroupId,
  )

const connectFanoutTracesToBreakoutPoints = (
  simpleRouteJson: SimpleRouteJson,
  breakoutPointIdByConnectionName: ReadonlyMap<string, string>,
): SimpleRouteJson => ({
  ...simpleRouteJson,
  traces: simpleRouteJson.traces?.map((trace) => {
    const breakoutPointId = breakoutPointIdByConnectionName.get(
      trace.connection_name ?? "",
    )
    if (!breakoutPointId) return trace

    return {
      ...trace,
      connectsTo: [...new Set([...(trace.connectsTo ?? []), breakoutPointId])],
    }
  }),
})

export interface SynchronizedBreakoutPoint {
  sourceTraceId: string
  routingPcbGroupId: string
  previousPoint: SingleLayerConnectionPoint
  fanoutExitPoint: SingleLayerConnectionPoint
}

/**
 * Synchronizes downstream references to relocated fanout boundary endpoints.
 * Positions are board-world points in mm (+X right, +Y top), not directions.
 */
export function Group_syncFanoutExitsWithGlobalConnections({
  fanoutInputSimpleRouteJson,
  fanoutOutputSimpleRouteJson,
  baseSimpleRouteJson,
  routingPhasePlan,
  laterRoutingPhasePlans = [],
}: {
  fanoutInputSimpleRouteJson: SimpleRouteJson
  fanoutOutputSimpleRouteJson: SimpleRouteJson
  baseSimpleRouteJson: SimpleRouteJson
  routingPhasePlan: RoutingPhasePlan
  laterRoutingPhasePlans?: RoutingPhasePlan[]
}): {
  downstreamSimpleRouteJson: SimpleRouteJson
  baseSimpleRouteJson: SimpleRouteJson
  synchronizedBreakoutPoints: SynchronizedBreakoutPoint[]
} {
  const routingPcbGroupId = routingPhasePlan.routingPcbGroupId
  const outputConnectionByName = new Map(
    fanoutOutputSimpleRouteJson.connections.map((connection) => [
      connection.name,
      connection,
    ]),
  )
  const newFanoutSourceKeepouts = fanoutOutputSimpleRouteJson.obstacles.filter(
    (obstacle) =>
      obstacle.isFanoutSourceKeepout === true &&
      obstacle.componentId !== undefined,
  )
  const completedSourceComponentIds = new Set(
    newFanoutSourceKeepouts.flatMap((obstacle) =>
      obstacle.componentId === undefined ? [] : [obstacle.componentId],
    ),
  )

  if (!routingPcbGroupId) {
    const hasConnectionsInLaterPhases =
      fanoutOutputSimpleRouteJson.connections.some((connection) =>
        laterRoutingPhasePlans.some((laterPlan) =>
          connectionIsInRoutingPhase(connection, laterPlan),
        ),
      )
    if (!hasConnectionsInLaterPhases) {
      return {
        downstreamSimpleRouteJson: fanoutOutputSimpleRouteJson,
        baseSimpleRouteJson,
        synchronizedBreakoutPoints: [],
      }
    }

    const inputConnectionNames = new Set(
      fanoutInputSimpleRouteJson.connections.map(
        (connection) => connection.name,
      ),
    )
    const baseConnections: SimpleRouteConnection[] =
      baseSimpleRouteJson.connections.flatMap((connection) => {
        if (!inputConnectionNames.has(connection.name)) {
          return [
            {
              ...connection,
              pointsToConnect: connection.pointsToConnect.map((point) => ({
                ...point,
              })),
            },
          ]
        }
        const outputConnection = outputConnectionByName.get(connection.name)
        if (!outputConnection) return []
        return [
          {
            ...outputConnection,
            pointsToConnect: outputConnection.pointsToConnect.map((point) => ({
              ...point,
            })),
          },
        ]
      })
    const retainedBaseObstacles = baseSimpleRouteJson.obstacles.filter(
      (obstacle) =>
        !obstacle.componentId ||
        !completedSourceComponentIds.has(obstacle.componentId),
    )

    return {
      downstreamSimpleRouteJson: filterSimpleRouteJsonConnections(
        fanoutOutputSimpleRouteJson,
        (connection) =>
          !laterRoutingPhasePlans.some((laterPlan) =>
            connectionIsInRoutingPhase(connection, laterPlan),
          ),
      ),
      baseSimpleRouteJson: {
        ...baseSimpleRouteJson,
        connections: baseConnections,
        obstacles: [...retainedBaseObstacles, ...newFanoutSourceKeepouts],
      },
      synchronizedBreakoutPoints: [],
    }
  }

  const baseConnections: SimpleRouteConnection[] =
    baseSimpleRouteJson.connections.map((connection) => ({
      ...connection,
      pointsToConnect: connection.pointsToConnect.map((point) => ({
        ...point,
      })),
    }))
  const synchronizedBreakoutPoints: SynchronizedBreakoutPoint[] = []
  const breakoutPointIdByConnectionName = new Map<string, string>()

  for (const inputConnection of fanoutInputSimpleRouteJson.connections) {
    if (
      inputConnection.routingPcbGroupId !== routingPcbGroupId ||
      !inputConnection.source_trace_id
    ) {
      continue
    }
    const outputConnection = outputConnectionByName.get(inputConnection.name)
    if (!outputConnection) continue

    const globalConnections = baseConnections.filter((connection) => {
      if (connection.routingPcbGroupId === routingPcbGroupId) return false

      const sharesSourceTrace =
        connection.source_trace_id === inputConnection.source_trace_id
      const sharesPointId = connection.pointsToConnect.some((globalPoint) =>
        inputConnection.pointsToConnect.some((inputPoint) =>
          srjPointsHaveSamePointId(globalPoint, inputPoint),
        ),
      )
      if (!sharesSourceTrace && !sharesPointId) return false

      return connection.pointsToConnect.some((globalPoint) =>
        inputConnection.pointsToConnect.some((inputPoint) =>
          srjPointsReferToSameEndpoint(globalPoint, inputPoint),
        ),
      )
    })
    // Capture every reference to this physical boundary endpoint before changing
    // coordinates. Electrical-net membership alone never selects an endpoint.
    const globalPointMatches = globalConnections.flatMap((globalConnection) =>
      globalConnection.pointsToConnect.flatMap((previousPoint, pointIndex) =>
        inputConnection.pointsToConnect.some((inputPoint) =>
          srjPointsReferToSameEndpoint(previousPoint, inputPoint),
        )
          ? [{ globalConnection, pointIndex, previousPoint }]
          : [],
      ),
    )

    const changedPointIndex = outputConnection.pointsToConnect.findIndex(
      (outputPoint, pointIndex) => {
        const inputPoint = inputConnection.pointsToConnect[pointIndex]
        return (
          inputPoint !== undefined &&
          !srjPointsHaveSameBoardPositionAndLayer(outputPoint, inputPoint)
        )
      },
    )
    if (changedPointIndex < 0) continue
    const fanoutExitPoint = outputConnection.pointsToConnect[changedPointIndex]
    if (globalPointMatches.length === 0) {
      synchronizedBreakoutPoints.push({
        sourceTraceId: inputConnection.source_trace_id,
        routingPcbGroupId,
        previousPoint: inputConnection.pointsToConnect[changedPointIndex]!,
        fanoutExitPoint,
      })
    }

    for (const {
      globalConnection,
      pointIndex,
      previousPoint,
    } of globalPointMatches) {
      const {
        terminalVia: _previousTerminalVia,
        ...previousPointWithoutLayerOverrides
      } = previousPoint
      const synchronizedGlobalPoint: SingleLayerConnectionPoint = {
        ...previousPointWithoutLayerOverrides,
        x: fanoutExitPoint.x,
        y: fanoutExitPoint.y,
        layer: fanoutExitPoint.layer,
        ...(fanoutExitPoint.terminalVia
          ? { terminalVia: { ...fanoutExitPoint.terminalVia } }
          : {}),
      }
      globalConnection.pointsToConnect[pointIndex] = synchronizedGlobalPoint
      if (previousPoint.pointId) {
        breakoutPointIdByConnectionName.set(
          inputConnection.name,
          previousPoint.pointId,
        )
      }
      synchronizedBreakoutPoints.push({
        sourceTraceId: inputConnection.source_trace_id,
        routingPcbGroupId,
        previousPoint,
        fanoutExitPoint,
      })
    }
  }

  // FanoutAutorouter replaces the completed source footprint's individual pad
  // obstacles with one keepout. Mirror that transformation into the base SRJ
  // used by later phases, while leaving fanout copper represented by traces.
  const retainedBaseObstacles = baseSimpleRouteJson.obstacles.filter(
    (obstacle) =>
      !obstacle.componentId ||
      !completedSourceComponentIds.has(obstacle.componentId),
  )
  return {
    downstreamSimpleRouteJson: removeCompletedFanoutConnections(
      connectFanoutTracesToBreakoutPoints(
        fanoutOutputSimpleRouteJson,
        breakoutPointIdByConnectionName,
      ),
      routingPcbGroupId,
    ),
    baseSimpleRouteJson: {
      ...baseSimpleRouteJson,
      connections: baseConnections,
      obstacles: [...retainedBaseObstacles, ...newFanoutSourceKeepouts],
    },
    synchronizedBreakoutPoints,
  }
}
