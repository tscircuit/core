import { getBusSourceTraceIdOrThrow } from "./getBusSourceTraceIdOrThrow"
import { getBusTargetLengthBounds } from "./getBusTargetLengthBounds"
import type { SourceNet, SourceTrace } from "circuit-json"
import type { Bus } from "lib/components/primitive-components/Bus"
import type {
  SimpleRouteBus,
  SimpleRouteConnection,
  SrjConnectionName,
} from "./SimpleRouteJson"

type SourceTraceId = SourceTrace["source_trace_id"]
type SourceNetId = SourceNet["source_net_id"]
type SubcircuitId = NonNullable<SourceTrace["subcircuit_id"]>
type GetBusesParams = {
  srjConnections: SimpleRouteConnection[]
  buses: Bus[]
  sourceTraces: SourceTrace[]
  subcircuitId?: SubcircuitId | null
  preservedSourceTraceIds?: ReadonlySet<SourceTraceId>
  planeTerminatedSourceTraceLayers?: ReadonlyMap<
    SourceTraceId,
    ReadonlySet<string>
  >
  boardLayers: readonly string[]
}

export type FanoutPourNetMap = Readonly<
  Record<string, string | readonly string[]>
>

const getBusSrjConnectionNamesOrThrow = ({
  srjConnections,
  bus,
  sourceTraceId,
  traceNameOrPortSelector,
  busSourceTraces,
}: {
  srjConnections: SimpleRouteConnection[]
  bus: Bus
  sourceTraceId: SourceTraceId
  traceNameOrPortSelector: string
  busSourceTraces: SourceTrace[]
}): SrjConnectionName[] => {
  // Branches can share an electrical net but still be distinct bus members.
  // Resolve their own routing connections before falling back to net routing.
  const directSrjConnections = srjConnections.filter(
    (srjConnection) => srjConnection.source_trace_id === sourceTraceId,
  )
  if (directSrjConnections.length > 0) {
    return directSrjConnections.map((srjConnection) => srjConnection.name)
  }

  const sourceTrace = busSourceTraces.find(
    (trace) => trace.source_trace_id === sourceTraceId,
  )!
  const connectedSourceTraces = busSourceTraces.filter(
    (trace) =>
      trace.source_trace_id === sourceTraceId ||
      (sourceTrace.subcircuit_connectivity_map_key !== undefined &&
        trace.subcircuit_connectivity_map_key ===
          sourceTrace.subcircuit_connectivity_map_key),
  )
  const connectedSourceNetIds = new Set(
    connectedSourceTraces.flatMap(
      (trace) => trace.connected_source_net_ids ?? [],
    ),
  )
  const matchingSrjConnections = srjConnections.filter((srjConnection) =>
    connectedSourceNetIds.has(srjConnection.name),
  )

  if (matchingSrjConnections.length === 0) {
    throw new Error(
      `Could not find an SRJ connection for "${traceNameOrPortSelector}" in bus "${bus.name}"`,
    )
  }
  return matchingSrjConnections.map((srjConnection) => srjConnection.name)
}

const normalizeNetName = (netNameOrSelector: string): string =>
  netNameOrSelector
    .trim()
    .replace(/^net\./, "")
    .replace(/^\./, "")

export const getPlaneTerminatedSourceTraceLayers = ({
  fanoutPourNetMap,
  sourceNets,
  sourceTraces,
  subcircuitId,
}: {
  fanoutPourNetMap?: FanoutPourNetMap
  sourceNets: SourceNet[]
  sourceTraces: SourceTrace[]
  subcircuitId?: SubcircuitId | null
}): Map<SourceTraceId, Set<string>> => {
  const planeLayersBySourceTraceId = new Map<SourceTraceId, Set<string>>()
  if (!fanoutPourNetMap) return planeLayersBySourceTraceId

  const planeLayersBySourceNetId = new Map<SourceNetId, Set<string>>()
  for (const [layer, netOrNets] of Object.entries(fanoutPourNetMap)) {
    const netNames = Array.isArray(netOrNets) ? netOrNets : [netOrNets]
    for (const netNameOrSelector of netNames) {
      const netName = normalizeNetName(netNameOrSelector)
      for (const sourceNet of sourceNets) {
        if (sourceNet.name !== netName) continue
        const sourceNetId = sourceNet.source_net_id
        const layers =
          planeLayersBySourceNetId.get(sourceNetId) ?? new Set<string>()
        layers.add(layer)
        planeLayersBySourceNetId.set(sourceNetId, layers)
      }
    }
  }

  for (const sourceTrace of sourceTraces) {
    if (subcircuitId && sourceTrace.subcircuit_id !== subcircuitId) continue
    if (sourceTrace.connected_source_port_ids.length !== 1) continue

    const mappedPlaneLayerSets = (sourceTrace.connected_source_net_ids ?? [])
      .map((sourceNetId) => planeLayersBySourceNetId.get(sourceNetId))
      .filter((layers): layers is Set<string> => layers !== undefined)
    const [firstPlaneLayers] = mappedPlaneLayerSets
    if (!firstPlaneLayers) continue
    // A port tied to multiple plane nets must have a common target layer.
    const layers = new Set(
      [...firstPlaneLayers].filter((layer) =>
        mappedPlaneLayerSets.every((planeLayers) => planeLayers.has(layer)),
      ),
    )
    if (!layers.size) {
      throw new Error(
        `Source trace "${sourceTrace.name ?? "unnamed trace"}" connects to fanout planes on multiple layers`,
      )
    }
    planeLayersBySourceTraceId.set(sourceTrace.source_trace_id, layers)
  }

  return planeLayersBySourceTraceId
}

/** Converts bus trace names or port selectors into SRJ constraints. */
export const getBusesForSimpleRouteJson = ({
  srjConnections,
  buses,
  sourceTraces,
  subcircuitId,
  planeTerminatedSourceTraceLayers,
  preservedSourceTraceIds,
  boardLayers,
}: GetBusesParams): SimpleRouteBus[] | undefined => {
  const declaredSrjBuses: SimpleRouteBus[] = []
  // Local fanout routes are prefixes of the global signal, not additional
  // timing references. Measure each selected signal from pad to pad once.
  const globalSrjConnections = srjConnections.filter(
    (connection) => !connection.routingPcbGroupId,
  )
  for (const bus of buses) {
    const busSubcircuitId = bus.getSubcircuit().subcircuit_id
    if (subcircuitId && busSubcircuitId !== subcircuitId) continue

    const busSourceTraces = sourceTraces.filter(
      (sourceTrace) => sourceTrace.subcircuit_id === busSubcircuitId,
    )
    const ownedSourceTraceIds = new Set<SourceTrace["source_trace_id"]>()
    const connectionNames = bus._parsedProps.connections.flatMap(
      (traceNameOrPortSelector) => {
        const sourceTraceId = getBusSourceTraceIdOrThrow({
          bus,
          busSourceTraces,
          traceNameOrPortSelector,
        })
        ownedSourceTraceIds.add(sourceTraceId)
        // Fixed copper has no pending SRJ connection; source_bus still keeps
        // every member so routing DRC checks the complete bus.
        if (preservedSourceTraceIds?.has(sourceTraceId)) return []
        return getBusSrjConnectionNamesOrThrow({
          srjConnections,
          bus,
          sourceTraceId,
          traceNameOrPortSelector,
          busSourceTraces,
        })
      },
    )

    if (new Set(connectionNames).size !== connectionNames.length) {
      throw new Error(
        `Bus "${bus.name}" resolves multiple entries to one trace`,
      )
    }

    if (connectionNames.length === 0) continue

    const matchingSourceTraceIds =
      bus._parsedProps.lengthMatchTo === undefined
        ? []
        : (bus.root!.db.source_bus.get(bus.source_bus_id!)!
            .length_match_source_trace_ids ?? [])
    const lengthMatchToConnectionNames = matchingSourceTraceIds
      .filter((sourceTraceId) => !ownedSourceTraceIds.has(sourceTraceId))
      .flatMap((sourceTraceId) => {
        if (preservedSourceTraceIds?.has(sourceTraceId)) return [sourceTraceId]
        return getBusSrjConnectionNamesOrThrow({
          srjConnections: globalSrjConnections,
          bus,
          sourceTraceId,
          traceNameOrPortSelector:
            busSourceTraces.find(
              (trace) => trace.source_trace_id === sourceTraceId,
            )!.name ?? "unnamed trace",
          busSourceTraces,
        })
      })

    // A named two-port trace chooses its signal path even when the net also
    // contains termination pads. Endpoint points are board-world XY in mm
    // (+X right, +Y up); layers and coordinates come from the placed pads.
    const lengthMatchingPaths = [
      ...new Set([...ownedSourceTraceIds, ...matchingSourceTraceIds]),
    ].flatMap((sourceTraceId) => {
      const sourceTrace = busSourceTraces.find(
        (trace) => trace.source_trace_id === sourceTraceId,
      )!
      const connectedSourcePortIds = new Set(
        busSourceTraces
          .filter(
            (trace) =>
              trace === sourceTrace ||
              (sourceTrace.subcircuit_connectivity_map_key !== undefined &&
                trace.subcircuit_connectivity_map_key ===
                  sourceTrace.subcircuit_connectivity_map_key),
          )
          .flatMap((trace) => trace.connected_source_port_ids),
      )
      if (
        connectedSourcePortIds.size <= 2 &&
        !matchingSourceTraceIds.includes(sourceTraceId)
      )
        return []
      const sourcePortIds =
        sourceTrace.connected_source_port_ids.length === 2
          ? sourceTrace.connected_source_port_ids
          : [...connectedSourcePortIds]
      if (sourcePortIds.length !== 2) return []
      const pcbPorts = sourcePortIds.map(
        (sourcePortId) =>
          bus.root!.db.pcb_port.getWhere({ source_port_id: sourcePortId })!,
      )
      const names = preservedSourceTraceIds?.has(sourceTraceId)
        ? [sourceTraceId]
        : getBusSrjConnectionNamesOrThrow({
            srjConnections: globalSrjConnections,
            bus,
            sourceTraceId,
            busSourceTraces,
            traceNameOrPortSelector: sourceTrace.name ?? "unnamed trace",
          })
      if (names.length !== 1) return []
      const [from, to] = pcbPorts.map((port) => ({
        x: port.x,
        y: port.y,
        layer: port.layers[0],
        pcb_port_id: port.pcb_port_id,
      }))
      return [
        {
          connectionName: names[0],
          pcbPortIds: [from.pcb_port_id, to.pcb_port_id] as [string, string],
          from,
          to,
        },
      ]
    })

    declaredSrjBuses.push({
      busId: bus.name,
      name: bus.name,
      connectionNames,
      ...(lengthMatchToConnectionNames.length > 0
        ? { lengthMatchToConnectionNames }
        : {}),
      ...(lengthMatchingPaths.length ? { lengthMatchingPaths } : {}),
      ...getBusTargetLengthBounds(bus),
      ...(bus._parsedProps.maxLengthSkew !== undefined
        ? { maxLengthSkew: bus._parsedProps.maxLengthSkew }
        : {}),
      ...(bus._parsedProps.pcbTraceWidth !== undefined
        ? { traceWidth: bus._parsedProps.pcbTraceWidth }
        : {}),
      ...(bus._parsedProps.pcbAllowedLayers !== undefined
        ? { allowedLayers: bus._parsedProps.pcbAllowedLayers }
        : {}),
      ...(bus._parsedProps.preferredLayer !== undefined
        ? { preferredLayer: bus._parsedProps.preferredLayer }
        : {}),
      ...(bus._parsedProps.preferredLayers !== undefined
        ? { preferredLayers: bus._parsedProps.preferredLayers }
        : {}),
    })
  }

  const planeSrjBuses: SimpleRouteBus[] = []
  for (const [sourceTraceId, layers] of planeTerminatedSourceTraceLayers ??
    []) {
    const sourceTrace = sourceTraces.find(
      (candidate) => candidate.source_trace_id === sourceTraceId,
    )
    const srjConnection = srjConnections.find(
      (connection) => connection.source_trace_id === sourceTraceId,
    )
    if (!sourceTrace || !srjConnection) continue

    const busId = sourceTrace.name ?? sourceTrace.source_trace_id
    if (
      [...declaredSrjBuses, ...planeSrjBuses].some((bus) => bus.busId === busId)
    ) {
      throw new Error(
        `Fanout plane trace "${sourceTrace.name ?? "unnamed trace"}" conflicts with an existing bus name`,
      )
    }
    const sourceLayer = srjConnection.pointsToConnect[0]!.layer
    const sourceLayerIndex = boardLayers.indexOf(sourceLayer)
    const candidatePlaneLayers = boardLayers.filter((layer) =>
      layers.has(layer),
    )
    if (
      sourceLayerIndex === -1 ||
      candidatePlaneLayers.length !== layers.size
    ) {
      throw new Error(
        `Fanout plane trace "${sourceTrace.name ?? "unnamed trace"}" references a layer outside the board stack`,
      )
    }
    // A drop needs one endpoint. Use physical stack distance, with board
    // order breaking ties independently of how the pour map was authored.
    const layer = candidatePlaneLayers.reduce(
      (nearestPlaneLayer, candidatePlaneLayer) =>
        Math.abs(boardLayers.indexOf(candidatePlaneLayer) - sourceLayerIndex) <
        Math.abs(boardLayers.indexOf(nearestPlaneLayer) - sourceLayerIndex)
          ? candidatePlaneLayer
          : nearestPlaneLayer,
    )
    planeSrjBuses.push({
      busId,
      name: busId,
      connectionNames: [srjConnection.name],
      termination: { type: "plane", layer },
    })
  }

  const srjBuses = [...planeSrjBuses, ...declaredSrjBuses]
  return srjBuses.length > 0 ? srjBuses : undefined
}
