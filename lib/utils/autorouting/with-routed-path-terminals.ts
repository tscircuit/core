import type {
  SimpleRouteConnection,
  SimpleRouteJson,
  SimplifiedPcbTrace,
  SingleLayerConnectionPoint,
  SrjConnectionName,
} from "./SimpleRouteJson"

type PathTerminal = SingleLayerConnectionPoint & { pointId: string }
type WireRoutePoint = Extract<
  SimplifiedPcbTrace["route"][number],
  { route_type: "wire" }
>

const TERMINAL_POSITION_TOLERANCE_MM = 1e-6

/** The path terminals that one routed trace starts and ends on. */
function getTerminalsJoinedByTrace(
  trace: SimplifiedPcbTrace,
  path: SimpleRouteConnection,
): PathTerminal[] {
  const wires = trace.route.filter(
    (point): point is WireRoutePoint => point.route_type === "wire",
  )
  const joined: PathTerminal[] = []
  for (const end of [wires[0], wires.at(-1)]) {
    if (!end) continue
    const terminal = path.pointsToConnect.find(
      (point): point is PathTerminal =>
        point.pointId !== undefined &&
        point.layer === end.layer &&
        Math.hypot(point.x - end.x, point.y - end.y) <=
          TERMINAL_POSITION_TOLERANCE_MM,
    )
    if (terminal && !joined.includes(terminal)) joined.push(terminal)
  }
  return joined
}

/**
 * A net keeps one terminal of each explicit path while that path is only a
 * routing request (reduceNetConnectionPointsForDifferentialPairPaths). Once
 * an earlier phase has routed the path, its copper joins both terminals. A
 * later phase then offers every joined terminal to the net's remaining taps,
 * and the routed trace declares the points it joins, so each tap attaches to
 * the nearest end of the trunk instead of the terminal chosen before routing.
 * Only a path whose copper already holds the net's kept terminal is expanded;
 * a path still requested in this phase is left alone. Points are board-world
 * mm (+X right, +Y up) and are copied unchanged.
 */
export function withRoutedPathTerminals(
  phaseInput: SimpleRouteJson,
  declaredConnections: SimpleRouteConnection[],
): SimpleRouteJson {
  const phaseConnectionByName: Record<
    SrjConnectionName,
    SimpleRouteConnection
  > = Object.assign(
    Object.create(null),
    Object.fromEntries(
      phaseInput.connections.map((connection) => [connection.name, connection]),
    ),
  )
  const routedPathConnectionByName: Record<
    SrjConnectionName,
    SimpleRouteConnection
  > = Object.create(null)
  for (const connection of declaredConnections) {
    if (
      !connection.netConnectionName ||
      Object.hasOwn(phaseConnectionByName, connection.name)
    )
      continue
    if (!Object.hasOwn(phaseConnectionByName, connection.netConnectionName))
      continue
    routedPathConnectionByName[connection.name] = connection
  }
  if (
    Object.keys(routedPathConnectionByName).length === 0 ||
    !phaseInput.traces?.length
  ) {
    return phaseInput
  }

  const addedTerminalsByNetConnectionName: Record<
    SrjConnectionName,
    PathTerminal[]
  > = Object.create(null)
  let routedPathTraceCount = 0
  const traces = phaseInput.traces.map((trace) => {
    if (!trace.connection_name) return trace
    const path = routedPathConnectionByName[trace.connection_name]
    if (!path?.netConnectionName) return trace
    const net = phaseConnectionByName[path.netConnectionName]
    if (!net) return trace
    const joined = getTerminalsJoinedByTrace(trace, path)
    const netPointIds = new Set(
      net.pointsToConnect.map((point) => point.pointId),
    )
    if (
      joined.length < 2 ||
      !joined.some((terminal) => netPointIds.has(terminal.pointId))
    ) {
      return trace
    }
    routedPathTraceCount++
    const added = addedTerminalsByNetConnectionName[net.name] ?? []
    for (const terminal of joined) {
      if (netPointIds.has(terminal.pointId)) continue
      if (added.some((point) => point.pointId === terminal.pointId)) continue
      added.push(terminal)
    }
    if (added.length > 0) addedTerminalsByNetConnectionName[net.name] = added
    const connectsTo = new Set([
      ...(trace.connectsTo ?? []),
      ...joined.map((terminal) => terminal.pointId),
    ])
    return { ...trace, connectsTo: [...connectsTo] }
  })
  if (routedPathTraceCount === 0) return phaseInput

  const connections = phaseInput.connections.map((connection) => {
    const added = addedTerminalsByNetConnectionName[connection.name]
    if (!added) return connection
    return {
      ...connection,
      pointsToConnect: [...connection.pointsToConnect, ...added],
    }
  })
  return { ...phaseInput, connections, traces }
}
