import { getCopperLayerDepths } from "./getCopperLayerDepths"
import type { CircuitJsonUtilObjects } from "@tscircuit/circuit-json-util"
import { su } from "@tscircuit/circuit-json-util"
import type {
  AnyCircuitElement,
  LayerRef,
  PcbBoard,
  PcbBreakoutPoint,
  PcbComponent,
  PcbCutout,
  PcbHole,
  PCBKeepout,
  PcbPanel,
  PcbPlatedHole,
  PcbPort,
  PcbSmtPad,
  PcbTrace,
  PcbTraceHint,
  PcbVia,
  SourceComponentInternalConnection,
  SourceNet,
  SourcePort,
  SourceTrace,
} from "circuit-json"
import {
  ConnectivityMap,
  getFullConnectivityMapFromCircuitJson,
} from "circuit-json-to-connectivity-map"
import { Bus } from "lib/components/primitive-components/Bus"
import { DifferentialPair } from "lib/components/primitive-components/DifferentialPair"
import type { ISubcircuit } from "lib/components/primitive-components/Group/Subcircuit/ISubcircuit"
import type { Trace } from "lib/components/primitive-components/Trace/Trace"
import { getViaSpanLayers } from "lib/utils/getViaSpanLayers"
import { findFloatingCopper } from "../copper-pour-connectivity/find-floating-copper"
import { getObstaclesFromCircuitJson } from "../obstacles/getObstaclesFromCircuitJson"
import type {
  PcbGroupId,
  SimpleRouteConnection,
  SimpleRouteDifferentialPair,
  SimpleRouteJson,
  SingleLayerConnectionPoint,
} from "./SimpleRouteJson"
import { expandSrjBoundsToIncludeConnectionPoints } from "./expand-srj-bounds-to-include-connection-points"
import { getSrjOutlineForRoutingBounds } from "./get-srj-outline-for-routing-bounds"
import { getDescendantSubcircuitIds } from "./getAncestorSubcircuitIds"
import {
  type FanoutPourNetMap,
  getBusesForSimpleRouteJson,
  getPlaneTerminatedSourceTraceLayers,
} from "./getBusesForSimpleRouteJson"
import { getDifferentialPairSourceTraceIds } from "./getDifferentialPairSourceTraceIds"
import { getDifferentialPairsForSimpleRouteJson } from "./getDifferentialPairsForSimpleRouteJson"
import { getPreservedRoutedSubcircuitTraces } from "./getPreservedRoutedSubcircuitTraces"
import { getUnbrokenCopperPourObstacles } from "./getUnbrokenCopperPourObstacles"
import { reduceNetConnectionPointsForDifferentialPairPaths } from "./reduceNetConnectionPointsForDifferentialPairPaths"

/**
 * Converts PCB trace-hint route points to SRJ connection points. Both inputs
 * use circuit-world millimeters in a right-handed frame (+X right, +Y up,
 * +Z toward the top layer); the values are points and no transform is applied.
 */
const getSrjConnectionPointsFromPcbTraceHints = (
  connectedPcbPorts: readonly PcbPort[],
  traceHintsByPcbPortId: ReadonlyMap<
    string,
    Array<{ index: number; hint: PcbTraceHint }>
  >,
) => {
  if (traceHintsByPcbPortId.size === 0 || connectedPcbPorts.length === 0) {
    return []
  }

  const matchedHints: Array<{
    index: number
    hint: PcbTraceHint
    pcbPort: PcbPort
  }> = []
  const seenPortIds = new Set<string>()
  for (const pcbPort of connectedPcbPorts) {
    if (seenPortIds.has(pcbPort.pcb_port_id)) continue
    seenPortIds.add(pcbPort.pcb_port_id)
    const hints = traceHintsByPcbPortId.get(pcbPort.pcb_port_id)
    if (!hints) continue
    for (const entry of hints) {
      matchedHints.push({ index: entry.index, hint: entry.hint, pcbPort })
    }
  }
  if (matchedHints.length === 0) return []
  if (matchedHints.length > 1) {
    matchedHints.sort((a, b) => a.index - b.index)
  }

  const points: Array<{ x: number; y: number; layer: LayerRef }> = []
  for (const { hint, pcbPort } of matchedHints) {
    const layer = pcbPort.layers?.[0] ?? "top"
    for (const routePoint of hint.route) {
      points.push({
        x: routePoint.x,
        y: routePoint.y,
        layer,
      })
    }
  }
  return points
}

const getOwningPcbBoardForSubcircuit = (
  db: CircuitJsonUtilObjects,
  subcircuitId: string,
): { board: PcbBoard | null; subcircuitIsBoard: boolean } => {
  const visitedSubcircuitIds = new Set<string>()
  let currentSubcircuitId: string | null = subcircuitId
  let isRequestedSubcircuit = true

  while (
    currentSubcircuitId &&
    !visitedSubcircuitIds.has(currentSubcircuitId)
  ) {
    visitedSubcircuitIds.add(currentSubcircuitId)
    const sourceGroup = db.source_group.getWhere({
      subcircuit_id: currentSubcircuitId,
    })
    const sourceBoard = sourceGroup
      ? db.source_board.getWhere({
          source_group_id: sourceGroup.source_group_id,
        })
      : undefined
    if (sourceBoard) {
      return {
        board:
          db.pcb_board.getWhere({
            source_board_id: sourceBoard.source_board_id,
          }) ?? null,
        subcircuitIsBoard: isRequestedSubcircuit,
      }
    }
    currentSubcircuitId = sourceGroup?.parent_subcircuit_id ?? null
    isRequestedSubcircuit = false
  }

  return { board: null, subcircuitIsBoard: false }
}

/**
 * This function can only be called in the PcbTraceRender phase or later
 */
export const getSimpleRouteJsonFromCircuitJson = ({
  db,
  circuitJson,
  allowViaInPad,
  subcircuit_id,
  minTraceWidth,
  minTraceToPadEdgeClearance,
  minTraceToHoleEdgeClearance,
  minViaEdgeToPadEdgeClearance,
  minViaHoleEdgeToViaHoleEdgeClearance,
  minPlatedHoleDrillEdgeToDrillEdgeClearance,
  minPadEdgeToPadEdgeClearance,
  minBoardEdgeClearance,
  minViaHoleDiameter,
  minViaPadDiameter,
  nominalTraceWidth,
  subcircuitComponent,
  routingPcbGroupId,
  pcb_panel_id,
  fanoutPourNetMap,
  ignoreExistingTopLevelPcbRouteState = false,
}: {
  db?: CircuitJsonUtilObjects
  circuitJson?: AnyCircuitElement[]
  allowViaInPad?: boolean
  subcircuit_id?: string | null
  minTraceWidth?: number
  nominalTraceWidth?: number
  minTraceToPadEdgeClearance?: number
  minTraceToHoleEdgeClearance?: number
  minViaEdgeToPadEdgeClearance?: number
  minViaHoleEdgeToViaHoleEdgeClearance?: number
  minPlatedHoleDrillEdgeToDrillEdgeClearance?: number
  minPadEdgeToPadEdgeClearance?: number
  minBoardEdgeClearance?: number
  minViaHoleDiameter?: number
  minViaPadDiameter?: number
  subcircuitComponent?: Pick<ISubcircuit, "selectAll"> & {
    pcb_group_id?: PcbGroupId | null
  }
  /** Manufacturing panel boundary for inter-board routing. */
  pcb_panel_id?: PcbPanel["pcb_panel_id"]
  /**
   * Selects the routing group used to bound outline-less copper pours. Other
   * SRJ content retains its normal subcircuit-wide semantics.
   */
  routingPcbGroupId?: PcbGroupId
  /**
   * Copper plane intent used by fanout routing. Source-only traces whose nets
   * are mapped here become internal plane-terminated buses in SRJ.
   */
  fanoutPourNetMap?: FanoutPourNetMap
  /**
   * Excludes existing root-level PCB route state from a fresh routing problem.
   * Routed child-subcircuit traces and vias remain fixed routing geometry.
   */
  ignoreExistingTopLevelPcbRouteState?: boolean
}): { simpleRouteJson: SimpleRouteJson; connMap: ConnectivityMap } => {
  if (!db && circuitJson) {
    db = su(circuitJson)
  }

  if (!db) {
    throw new Error("db or circuitJson is required")
  }

  const traceHints = db.pcb_trace_hint.list()
  const traceHintsByPcbPortId = new Map<
    string,
    Array<{ index: number; hint: PcbTraceHint }>
  >()
  for (let i = 0; i < traceHints.length; i++) {
    const hint = traceHints[i]!
    let list = traceHintsByPcbPortId.get(hint.pcb_port_id)
    if (!list) {
      list = []
      traceHintsByPcbPortId.set(hint.pcb_port_id, list)
    }
    list.push({ index: i, hint })
  }

  const relevantSubcircuitIds: Set<string> | null = subcircuit_id
    ? new Set([subcircuit_id])
    : null
  if (subcircuit_id) {
    const descendantSubcircuitIds = getDescendantSubcircuitIds(
      db,
      subcircuit_id,
    )
    for (const id of descendantSubcircuitIds) {
      relevantSubcircuitIds!.add(id)
    }
  }

  const allElements = circuitJson ?? db.toArray()
  const sourceTraceById = new Map(
    allElements.flatMap((element) =>
      element.type === "source_trace"
        ? [[element.source_trace_id, element] as const]
        : [],
    ),
  )
  // Imported copper can omit its optional scope metadata while its source
  // trace still declares the owning subcircuit. Resolve that ownership before
  // filtering, preserving the physical route and the caller's input objects.
  // A fresh-routing request retains its policy of discarding unscoped copper.
  const scopedElements = allElements.map((element) => {
    if (
      ignoreExistingTopLevelPcbRouteState ||
      element.type !== "pcb_trace" ||
      element.subcircuit_id ||
      !element.source_trace_id
    ) {
      return element
    }
    const inheritedSubcircuitId = sourceTraceById.get(
      element.source_trace_id,
    )?.subcircuit_id
    return inheritedSubcircuitId
      ? { ...element, subcircuit_id: inheritedSubcircuitId }
      : element
  })
  const subcircuitElements = scopedElements.filter(
    (e) =>
      !subcircuit_id ||
      ("subcircuit_id" in e && relevantSubcircuitIds!.has(e.subcircuit_id!)),
  )

  let board: PcbBoard | undefined | null = null
  let subcircuitIsBoard = false
  if (subcircuit_id) {
    const owningBoard = getOwningPcbBoardForSubcircuit(db, subcircuit_id)
    board = owningBoard.board
    subcircuitIsBoard = owningBoard.subcircuitIsBoard && board !== null
  }

  const panel = pcb_panel_id ? db.pcb_panel.get(pcb_panel_id) : undefined
  if (!board && !panel) {
    board = db.pcb_board.list()[0]
  }

  const stackup =
    board && db.pcb_stackup.getWhere({ pcb_board_id: board.pcb_board_id })
  db = su(subcircuitElements)

  // Single-pass index of subcircuitElements to avoid repeated linear db scans.
  type IndexedSourceComponent = Extract<
    AnyCircuitElement,
    { type: "source_component" }
  >
  const sourceComponents: IndexedSourceComponent[] = []
  const sourceComponentById = new Map<string, IndexedSourceComponent>()
  const sourcePorts: SourcePort[] = []
  const sourcePortById = new Map<string, SourcePort>()
  const sourceTraces: SourceTrace[] = []
  const scopedSourceTraceById = new Map<string, SourceTrace>()
  const allSourceNets: SourceNet[] = []
  const sourceNetById = new Map<string, SourceNet>()
  const pcbPorts: PcbPort[] = []
  const pcbPortById = new Map<string, PcbPort>()
  const pcbPortBySourcePortId = new Map<string, PcbPort>()
  const pcbPortsBySourcePortId = new Map<
    string,
    Array<{ index: number; port: PcbPort }>
  >()
  const pcbComponents: PcbComponent[] = []
  const pcbSmtPads: PcbSmtPad[] = []
  const pcbSmtPadByPcbPortId = new Map<string, PcbSmtPad>()
  const pcbPlatedHoles: PcbPlatedHole[] = []
  const pcbPlatedHoleByPcbPortId = new Map<string, PcbPlatedHole>()
  const pcbHoles: PcbHole[] = []
  const pcbTraces: PcbTrace[] = []
  const pcbVias: PcbVia[] = []
  const pcbKeepouts: PCBKeepout[] = []
  const pcbCutouts: PcbCutout[] = []
  const allBreakoutPoints: PcbBreakoutPoint[] = []
  const pcbBoards: PcbBoard[] = []
  const internalConnections: SourceComponentInternalConnection[] = []

  for (const elm of subcircuitElements) {
    switch (elm.type) {
      case "source_component":
        sourceComponents.push(elm)
        if (!sourceComponentById.has(elm.source_component_id)) {
          sourceComponentById.set(elm.source_component_id, elm)
        }
        break
      case "source_port":
        sourcePorts.push(elm)
        if (!sourcePortById.has(elm.source_port_id)) {
          sourcePortById.set(elm.source_port_id, elm)
        }
        break
      case "source_trace":
        sourceTraces.push(elm)
        if (!scopedSourceTraceById.has(elm.source_trace_id)) {
          scopedSourceTraceById.set(elm.source_trace_id, elm)
        }
        break
      case "source_net":
        allSourceNets.push(elm)
        if (!sourceNetById.has(elm.source_net_id)) {
          sourceNetById.set(elm.source_net_id, elm)
        }
        break
      case "pcb_port": {
        const portIndex = pcbPorts.length
        pcbPorts.push(elm)
        if (!pcbPortById.has(elm.pcb_port_id)) {
          pcbPortById.set(elm.pcb_port_id, elm)
        }
        if (elm.source_port_id) {
          if (!pcbPortBySourcePortId.has(elm.source_port_id)) {
            pcbPortBySourcePortId.set(elm.source_port_id, elm)
          }
          let list = pcbPortsBySourcePortId.get(elm.source_port_id)
          if (!list) {
            list = []
            pcbPortsBySourcePortId.set(elm.source_port_id, list)
          }
          list.push({ index: portIndex, port: elm })
        }
        break
      }
      case "pcb_component":
        pcbComponents.push(elm)
        break
      case "pcb_smtpad":
        pcbSmtPads.push(elm)
        if (elm.pcb_port_id && !pcbSmtPadByPcbPortId.has(elm.pcb_port_id)) {
          pcbSmtPadByPcbPortId.set(elm.pcb_port_id, elm)
        }
        break
      case "pcb_plated_hole":
        pcbPlatedHoles.push(elm)
        if (elm.pcb_port_id && !pcbPlatedHoleByPcbPortId.has(elm.pcb_port_id)) {
          pcbPlatedHoleByPcbPortId.set(elm.pcb_port_id, elm)
        }
        break
      case "pcb_hole":
        pcbHoles.push(elm)
        break
      case "pcb_trace":
        pcbTraces.push(elm)
        break
      case "pcb_via":
        pcbVias.push(elm)
        break
      case "pcb_keepout":
        pcbKeepouts.push(elm)
        break
      case "pcb_cutout":
        pcbCutouts.push(elm)
        break
      case "pcb_breakout_point":
        allBreakoutPoints.push(elm)
        break
      case "pcb_board":
        pcbBoards.push(elm)
        break
      case "source_component_internal_connection":
        internalConnections.push(elm)
        break
    }
  }

  const getPortSelector = (sourcePort: SourcePort | null | undefined) => {
    if (!sourcePort?.source_component_id) return undefined
    const sourceComponent = sourceComponentById.get(
      sourcePort.source_component_id,
    )
    if (!sourceComponent?.name) return undefined
    return `${sourceComponent.name}.${sourcePort.name}`
  }
  // Ordinary child groups share the board's subcircuit ID. They must not
  // supply the board's routing/plane bounds unless explicitly selected.
  const pcbGroup = routingPcbGroupId
    ? db.pcb_group.get(routingPcbGroupId)
    : subcircuit_id && !subcircuitIsBoard
      ? db.pcb_group.getWhere({ subcircuit_id })
      : undefined
  let activeRoutingPcbGroupId = subcircuitComponent?.pcb_group_id
  if (activeRoutingPcbGroupId == null && !subcircuitIsBoard) {
    activeRoutingPcbGroupId = pcbGroup?.pcb_group_id
  }

  const sharedConnMap =
    getFullConnectivityMapFromCircuitJson(subcircuitElements)

  const breakoutPoints = allBreakoutPoints.filter(
    (bp) => !subcircuit_id || relevantSubcircuitIds?.has(bp.subcircuit_id!),
  )
  const breakoutPointIsInActiveRoutingGroup = (
    breakoutPoint: (typeof breakoutPoints)[number],
  ) =>
    breakoutPoint.subcircuit_id === subcircuit_id &&
    (activeRoutingPcbGroupId
      ? breakoutPoint.pcb_group_id === activeRoutingPcbGroupId
      : !subcircuitIsBoard)

  // SRJ uses two separate fields for routing state:
  // - connections: copper the current autorouter still needs to create.
  // - traces: copper that already exists and must be preserved.
  //
  // Manual copper is rendered before autorouting, and child subcircuits are
  // autorouted before their parent board. Those existing routes belong in
  // `traces`, not `connections`; otherwise later routing can cross or recreate
  // them.
  //
  // Keep connectivity metadata on preserved traces so parent routes can
  // legally touch child fanout copper that belongs to the same connected net.
  const preservedRoutedSubcircuitTraces = getPreservedRoutedSubcircuitTraces({
    scopedDb: db,
    relevantSubcircuitIds,
  })
  const preservedSrjTraceByPcbTraceId = new Map(
    preservedRoutedSubcircuitTraces.map((trace) => [trace.pcb_trace_id, trace]),
  )
  const isPcbViaRepresentedByPreservedSrjTrace = (via: PcbVia): boolean => {
    if (!via.pcb_trace_id) return false
    const preservedTrace = preservedSrjTraceByPcbTraceId.get(via.pcb_trace_id)
    if (!preservedTrace) return false
    const pcbViaLayerNames = new Set(via.layers)

    return preservedTrace.route.some((routePoint) => {
      // Both positions are circuit-world points in mm copied from the same
      // Circuit JSON route, so an exact coordinate comparison is intentional.
      if (
        routePoint.route_type !== "via" ||
        routePoint.x !== via.x ||
        routePoint.y !== via.y
      ) {
        return false
      }
      const routeViaLayerNames = new Set(
        getViaSpanLayers({
          fromLayer: routePoint.from_layer as LayerRef,
          toLayer: routePoint.to_layer as LayerRef,
          layerCount: board?.num_layers ?? 2,
        }),
      )
      return (
        routeViaLayerNames.size === pcbViaLayerNames.size &&
        [...routeViaLayerNames].every((layer) => pcbViaLayerNames.has(layer))
      )
    })
  }

  const obstacles = getObstaclesFromCircuitJson(
    [
      ...(board ? [board] : []),
      ...sourceComponents,
      ...sourcePorts,
      ...pcbPorts,
      ...pcbComponents,
      ...pcbSmtPads,
      ...pcbPlatedHoles,
      ...pcbHoles,
      // Footprint copper primitives such as solder-jumper bridges are fixed.
      ...pcbTraces.filter((trace) => !trace.source_trace_id),
      ...pcbVias.filter(
        (via) =>
          (!ignoreExistingTopLevelPcbRouteState ||
            Boolean(via.subcircuit_id)) &&
          !isPcbViaRepresentedByPreservedSrjTrace(via),
      ),
      ...pcbKeepouts,
      ...pcbCutouts,
    ].filter(
      (e) =>
        e.type === "pcb_board" ||
        (panel &&
          "pcb_panel_id" in e &&
          e.pcb_panel_id === panel.pcb_panel_id) ||
        !subcircuit_id ||
        relevantSubcircuitIds?.has(e.subcircuit_id!),
    ),
    sharedConnMap,
  )
  obstacles.push(
    ...getUnbrokenCopperPourObstacles({
      connMap: sharedConnMap,
      subcircuitComponent,
      board,
      group: pcbGroup,
    }),
  )

  // Add every equivalent ID from the shared connectivity map to each obstacle.
  for (const obstacle of obstacles) {
    const additionalIds = obstacle.connectedTo.flatMap((id) =>
      sharedConnMap.getIdsConnectedToNet(id),
    )
    // Keep circuit IDs after expansion; map-local net labels can change
    // between phases and must not influence routing identity.
    obstacle.connectedTo = [
      ...new Set([...obstacle.connectedTo, ...additionalIds]),
    ].filter((id) => sharedConnMap.getIdsConnectedToNet(id).length === 0)
  }

  // Build mapping from source_port_id to internal connection ID for interconnects
  const sourcePortIdToInternalConnectionId = new Map<string, string>()
  for (const ic of internalConnections) {
    for (const sourcePortId of ic.source_port_ids) {
      sourcePortIdToInternalConnectionId.set(
        sourcePortId,
        ic.source_component_internal_connection_id,
      )
    }
  }

  // Build mapping from pcb_smtpad_id/pcb_plated_hole_id to source_port_id via pcb_port
  const pcbElementIdToSourcePortId = new Map<string, string>()
  for (const pcbPort of pcbPorts) {
    if (pcbPort.source_port_id) {
      // Find the smtpad or plated hole associated with this port
      const smtpad = pcbSmtPadByPcbPortId.get(pcbPort.pcb_port_id)
      if (smtpad) {
        pcbElementIdToSourcePortId.set(
          smtpad.pcb_smtpad_id,
          pcbPort.source_port_id,
        )
      }
      const platedHole = pcbPlatedHoleByPcbPortId.get(pcbPort.pcb_port_id)
      if (platedHole) {
        pcbElementIdToSourcePortId.set(
          platedHole.pcb_plated_hole_id,
          pcbPort.source_port_id,
        )
      }
    }
  }

  // Set offBoardConnectsTo and netIsAssignable for obstacles that are part of internal connections
  for (const obstacle of obstacles) {
    for (const connectedId of obstacle.connectedTo) {
      const sourcePortId = pcbElementIdToSourcePortId.get(connectedId)
      if (sourcePortId) {
        const internalConnectionId =
          sourcePortIdToInternalConnectionId.get(sourcePortId)
        if (internalConnectionId) {
          obstacle.offBoardConnectsTo = [internalConnectionId]
          obstacle.netIsAssignable = true
          break
        }
      }
    }
  }

  // Calculate bounds
  const allPoints = obstacles
    .flatMap((o) => [
      {
        x: o.center.x - o.width / 2,
        y: o.center.y - o.height / 2,
      },
      {
        x: o.center.x + o.width / 2,
        y: o.center.y + o.height / 2,
      },
    ])
    .concat(board?.outline ?? [])

  const boardBounds =
    board && !board.outline
      ? {
          minX: board.center.x - board.width! / 2,
          maxX: board.center.x + board.width! / 2,
          minY: board.center.y - board.height! / 2,
          maxY: board.center.y + board.height! / 2,
        }
      : undefined

  let bounds: { minX: number; maxX: number; minY: number; maxY: number }

  // For non-board subcircuits (e.g. breakout regions), the pcb_group
  // defines the routing boundary, not the parent board.
  const useGroupBoundsAsSrjBounds = !!(
    pcbGroup?.width &&
    pcbGroup.height &&
    subcircuit_id &&
    !subcircuitIsBoard
  )

  if (useGroupBoundsAsSrjBounds) {
    bounds = {
      minX: pcbGroup!.center.x - pcbGroup!.width! / 2,
      maxX: pcbGroup!.center.x + pcbGroup!.width! / 2,
      minY: pcbGroup!.center.y - pcbGroup!.height! / 2,
      maxY: pcbGroup!.center.y + pcbGroup!.height! / 2,
    }
  } else if (panel) {
    bounds = {
      minX: panel.center.x - panel.width / 2,
      maxX: panel.center.x + panel.width / 2,
      minY: panel.center.y - panel.height / 2,
      maxY: panel.center.y + panel.height / 2,
    }
  } else if (boardBounds) {
    bounds = boardBounds
  } else {
    bounds = {
      minX: Math.min(...allPoints.map((p) => p.x)) - 1,
      maxX: Math.max(...allPoints.map((p) => p.x)) + 1,
      minY: Math.min(...allPoints.map((p) => p.y)) - 1,
      maxY: Math.max(...allPoints.map((p) => p.y)) + 1,
    }
  }

  if (pcbGroup?.width && pcbGroup.height && !useGroupBoundsAsSrjBounds) {
    const groupBounds = {
      minX: pcbGroup.center.x - pcbGroup.width / 2,
      maxX: pcbGroup.center.x + pcbGroup.width / 2,
      minY: pcbGroup.center.y - pcbGroup.height / 2,
      maxY: pcbGroup.center.y + pcbGroup.height / 2,
    }
    bounds = {
      minX: Math.min(bounds.minX, groupBounds.minX),
      maxX: Math.max(bounds.maxX, groupBounds.maxX),
      minY: Math.min(bounds.minY, groupBounds.minY),
      maxY: Math.max(bounds.maxY, groupBounds.maxY),
    }
  }
  const sourceTraceIdsAlreadyPreservedAsSrjTraces = new Set(
    pcbTraces
      .filter((t) => {
        if (!t.source_trace_id) return false

        // While routing one subcircuit, skip source_traces already routed in
        // that same subcircuit. Descendant routed traces are still preserved as
        // fixed SRJ traces above.
        if (subcircuit_id) return t.subcircuit_id === subcircuit_id

        // While routing the board, only skip a source_trace when the existing
        // pcb_trace is the child subcircuit's own routed copy. Cross-boundary
        // or board-owned source_traces must remain routable board connections.
        if (!t.subcircuit_id) return false

        const sourceTrace = scopedSourceTraceById.get(t.source_trace_id)
        return sourceTrace?.subcircuit_id === t.subcircuit_id
      })
      .map((t) => t.source_trace_id)
      .filter((id): id is string => Boolean(id)),
  )
  // Build a map of source_port_id → breakout point for adding breakout
  // waypoints to cross-boundary trace connections.
  const sourcePortIdToBreakoutPoint = new Map<
    string,
    (typeof breakoutPoints)[0]
  >()
  for (const bp of breakoutPoints) {
    const spId = (bp as any).source_port_id as string | undefined
    if (spId) sourcePortIdToBreakoutPoint.set(spId, bp)
  }

  const getPcbPortRoutePoint = (
    pcbPort: PcbPort,
  ): SingleLayerConnectionPoint & { pointId: string } => {
    const layer = pcbPort.layers?.[0] ?? "top"
    const breakoutPoint = sourcePortIdToBreakoutPoint.get(
      pcbPort.source_port_id,
    )
    const portSelector = getPortSelector(
      sourcePortById.get(pcbPort.source_port_id),
    )

    // A parent routing scope connects to the child's boundary endpoint. The
    // child-owned routing scope still connects the physical pad to that same
    // breakout point.
    if (breakoutPoint && !breakoutPointIsInActiveRoutingGroup(breakoutPoint)) {
      return {
        x: breakoutPoint.x,
        y: breakoutPoint.y,
        layer: breakoutPoint.layer ?? layer,
        pointId: breakoutPoint.pcb_breakout_point_id,
        port_selector: portSelector,
      }
    }

    return {
      x: pcbPort.x,
      y: pcbPort.y,
      layer,
      pointId: pcbPort.pcb_port_id,
      pcb_port_id: pcbPort.pcb_port_id,
      port_selector: portSelector,
    }
  }

  // Create connections from source traces in this routing scope. Any
  // source_trace represented by `preservedRoutedSubcircuitTraces` is excluded
  // here so it is preserved as fixed copper instead of re-routed.
  // For cross-boundary traces, add breakout points as additional
  // waypoints so the autorouter routes through the boundary.
  const differentialPairs: DifferentialPair[] =
    subcircuitComponent?.selectAll<DifferentialPair>("differentialpair") ?? []
  const differentialPairSourceTraceIds = getDifferentialPairSourceTraceIds({
    differentialPairs,
    sourceTraces,
    subcircuitId: subcircuit_id,
  })
  const exposedBridgeSourceTraceIds = new Set<SourceTrace["source_trace_id"]>()
  const writtenPathSourceTraceIds = new Set<SourceTrace["source_trace_id"]>()
  for (const trace of subcircuitComponent?.selectAll<Trace>("trace") ?? []) {
    const sourceTraceId = trace.source_trace_id
    if (!sourceTraceId) continue
    if (trace._exposesSubcircuitConnection) {
      exposedBridgeSourceTraceIds.add(sourceTraceId)
    }
    // Source rows can be shared by equivalent trace declarations. Use the
    // declaration that supplied the stored order.
    if (
      "path" in trace.props &&
      sourceTraceById.get(sourceTraceId)?.name === trace._parsedProps.name
    ) {
      writtenPathSourceTraceIds.add(sourceTraceId)
    }
  }
  const orderedPathsBySourceTraceId = new Map<
    SourceTrace["source_trace_id"],
    NonNullable<SimpleRouteConnection["path"]>
  >()
  for (const sourceTrace of sourceTraces) {
    const portCount = sourceTrace.connected_source_port_ids.length
    const hasWidthOnPair =
      portCount === 2 && sourceTrace.min_trace_thickness !== undefined
    const hasOrderedChain =
      portCount > 2 &&
      writtenPathSourceTraceIds.has(sourceTrace.source_trace_id)
    if (!hasWidthOnPair && !hasOrderedChain) continue
    // The path lists ports only. A `net.X` entry attaches the chain to that
    // net through the net connection; it is not a position in the chain.
    const path = sourceTrace.connected_source_port_ids.flatMap(
      (source_port_id) => {
        const port = pcbPortBySourcePortId.get(source_port_id)
        if (!port || port.x === undefined || port.y === undefined) return []
        return [getPcbPortRoutePoint(port).pointId]
      },
    )
    if (
      path.length === sourceTrace.connected_source_port_ids.length &&
      new Set(path).size === path.length
    ) {
      orderedPathsBySourceTraceId.set(sourceTrace.source_trace_id, path)
    }
  }
  // Preserve two-terminal pair sections and every ordered multi-port path
  // before reducing the rest of each net.
  const explicitPathSourceTraceIds = new Set([
    ...sourceTraces
      .filter(
        (trace) =>
          (differentialPairSourceTraceIds.has(trace.source_trace_id) &&
            trace.connected_source_port_ids.length === 2) ||
          ((trace.max_length !== undefined ||
            trace.max_via_count !== undefined) &&
            trace.connected_source_port_ids.length >= 2),
      )
      .map((trace) => trace.source_trace_id),
    ...orderedPathsBySourceTraceId.keys(),
  ])
  const planeTerminatedSourceTraceLayers = getPlaneTerminatedSourceTraceLayers({
    fanoutPourNetMap,
    sourceNets: allSourceNets,
    // Breakout connections already route these pads to their escape points.
    // Emitting plane terminations too would duplicate them without a source pad.
    sourceTraces: sourceTraces.filter(
      (sourceTrace) =>
        !sourceTrace.connected_source_port_ids.some((sourcePortId) =>
          sourcePortIdToBreakoutPoint.has(sourcePortId),
        ),
    ),
    subcircuitId: subcircuit_id,
  })
  const directTraceConnections = sourceTraces
    .filter(
      (trace) =>
        !sourceTraceIdsAlreadyPreservedAsSrjTraces.has(trace.source_trace_id),
    )
    .filter(
      (trace) =>
        !subcircuit_id || (trace as any).subcircuit_id === subcircuit_id,
    )
    // Net-attached traces contribute their terminals to connectionsFromNets.
    // Explicit paths, netless traces and plane terminations retain their own connection.
    .filter(
      (sourceTrace) =>
        sourceTrace.connected_source_net_ids.length === 0 ||
        explicitPathSourceTraceIds.has(sourceTrace.source_trace_id) ||
        planeTerminatedSourceTraceLayers.has(sourceTrace.source_trace_id),
    )
    .map((trace) => {
      const connectedPcbPorts = trace.connected_source_port_ids
        .map((sourcePortId) => pcbPortBySourcePortId.get(sourcePortId) ?? null)
        .filter((pcbPort): pcbPort is PcbPort => pcbPort !== null)

      const isPlaneTerminatedSourceTrace = planeTerminatedSourceTraceLayers.has(
        trace.source_trace_id,
      )
      if (
        connectedPcbPorts.length < 2 &&
        !(isPlaneTerminatedSourceTrace && connectedPcbPorts.length === 1)
      ) {
        return null
      }

      for (const connectedPort of connectedPcbPorts) {
        if (connectedPort.x === undefined || connectedPort.y === undefined) {
          console.error(
            `(source_port_id: ${connectedPort.source_port_id}) for trace ${trace.source_trace_id} does not have x/y coordinates. Skipping this trace.`,
          )
          return null
        }
      }

      const connectedPortRoutePoints = connectedPcbPorts.map((port) =>
        getPcbPortRoutePoint(port),
      )
      let path = orderedPathsBySourceTraceId.get(trace.source_trace_id)
      let srjTraceHintConnectionPoints: SimpleRouteConnection["pointsToConnect"]
      if (
        traceHints.length &&
        path?.length === 2 &&
        trace.min_trace_thickness !== undefined
      ) {
        // Follow each pad's escape hints outwards, then enter the destination
        // in reverse order. Otherwise the direct edge would bypass the hints.
        const [start, end] = connectedPcbPorts
        const waypoints = [
          ...getSrjConnectionPointsFromPcbTraceHints(
            [start!],
            traceHintsByPcbPortId,
          ),
          ...getSrjConnectionPointsFromPcbTraceHints(
            [end!],
            traceHintsByPcbPortId,
          ).reverse(),
        ].map((point, index) => ({
          ...point,
          pointId: `${trace.source_trace_id}_hint_${index}`,
        }))
        srjTraceHintConnectionPoints = waypoints
        path = [path[0]!, ...waypoints.map((point) => point.pointId), path[1]!]
      } else {
        srjTraceHintConnectionPoints = getSrjConnectionPointsFromPcbTraceHints(
          connectedPcbPorts,
          traceHintsByPcbPortId,
        )
      }
      const [firstConnectedPortRoutePoint, ...remainingPortRoutePoints] =
        connectedPortRoutePoints
      return {
        name:
          trace.source_trace_id ??
          sharedConnMap.getNetConnectedToId(trace.source_trace_id) ??
          "",
        source_trace_id: trace.source_trace_id,
        ...(trace.max_length !== undefined && { maxLength: trace.max_length }),
        ...(trace.max_via_count !== undefined && {
          maxViaCount: trace.max_via_count,
        }),
        nominalTraceWidth: trace.min_trace_thickness,
        width: trace.min_trace_thickness,
        // Simple Route JSON connections are multi-terminal, so retain every
        // source trace endpoint in the autorouter input.
        pointsToConnect: [
          firstConnectedPortRoutePoint,
          ...srjTraceHintConnectionPoints,
          ...remainingPortRoutePoints,
        ],
        ...(path ? { path } : {}),
      } as SimpleRouteConnection
    })
    .filter((c): c is SimpleRouteConnection => c !== null)

  const explicitPathConnections = directTraceConnections.filter(
    (connection) =>
      connection.source_trace_id !== undefined &&
      explicitPathSourceTraceIds.has(connection.source_trace_id),
  )
  const explicitPathConnectionsBySourceTraceId = new Map<
    string,
    SimpleRouteConnection[]
  >()
  for (const connection of explicitPathConnections) {
    const traceId = connection.source_trace_id!
    let list = explicitPathConnectionsBySourceTraceId.get(traceId)
    if (!list) {
      list = []
      explicitPathConnectionsBySourceTraceId.set(traceId, list)
    }
    list.push(connection)
  }
  const explicitPathSourcePortIds = new Set(
    explicitPathConnections.flatMap(
      (connection) =>
        sourceTraceById.get(connection.source_trace_id!)!
          .connected_source_port_ids,
    ),
  )

  const source_nets = allSourceNets.filter(
    (e) => !subcircuit_id || e.subcircuit_id === subcircuit_id,
  )

  const connectionsFromNets: SimpleRouteConnection[] = []
  const connectionFromNetId = new Map<string, SimpleRouteConnection>()
  const pinToNetConnections: SimpleRouteConnection[] = []
  const handledNetConnectivityKeys = new Set<string>()

  // The scoped DB includes descendants so their routed copper can be preserved
  // as fixed geometry. That must not make every descendant source trace new
  // routing intent for the current subcircuit. Descendant endpoints are only
  // eligible through an explicit current-scope net reference or exposed-net
  // contract.
  const sourceNetIds = new Set(source_nets.map((net) => net.source_net_id))
  const currentSubcircuitSourceTraces = sourceTraces.filter(
    (trace) => !subcircuit_id || trace.subcircuit_id === subcircuit_id,
  )
  const exposedDescendantSourceNetIds = new Set<string>()
  for (const trace of currentSubcircuitSourceTraces) {
    // Subcircuit creates exposed-net bridge traces with this explicit marker.
    // A trace display name is user-facing and must not determine routing scope.
    if (!exposedBridgeSourceTraceIds.has(trace.source_trace_id)) {
      continue
    }
    for (const sourceNetId of trace.connected_source_net_ids ?? []) {
      if (!sourceNetIds.has(sourceNetId)) {
        exposedDescendantSourceNetIds.add(sourceNetId)
      }
    }
  }
  const routedDescendantSourceTraceIds = new Set(
    subcircuit_id
      ? pcbTraces
          .filter(
            (trace) =>
              trace.subcircuit_id &&
              trace.subcircuit_id !== subcircuit_id &&
              relevantSubcircuitIds?.has(trace.subcircuit_id),
          )
          .map((trace) => trace.source_trace_id)
          .filter((id): id is string => Boolean(id))
      : [],
  )
  const sourceTracesEligibleForNetConnections = sourceTraces
    .filter(
      (trace) => !planeTerminatedSourceTraceLayers.has(trace.source_trace_id),
    )
    .filter(
      (trace) =>
        // Existing copper must still contribute endpoint connectivity when it
        // belongs to the scope currently being routed. Descendant copper is
        // preserved as static geometry only, preventing it from being routed
        // a second time by its parent.
        !sourceTraceIdsAlreadyPreservedAsSrjTraces.has(trace.source_trace_id) ||
        (subcircuit_id != null && trace.subcircuit_id === subcircuit_id),
    )
    .filter(
      (trace) =>
        !subcircuit_id ||
        trace.subcircuit_id === subcircuit_id ||
        (trace.connected_source_net_ids?.some((id) => sourceNetIds.has(id)) ??
          false) ||
        ((trace.connected_source_net_ids?.some((id) =>
          exposedDescendantSourceNetIds.has(id),
        ) ??
          false) &&
          !routedDescendantSourceTraceIds.has(trace.source_trace_id)),
    )
  const getSourceConnectivityKey = (id?: string | null) =>
    id ? (sharedConnMap.getNetConnectedToId(id) ?? id) : null

  const sourceNetsByConnectivityKey = new Map<string, SourceNet[]>()
  for (const sourceNet of source_nets) {
    const key = getSourceConnectivityKey(sourceNet.source_net_id)
    if (!key) continue
    let list = sourceNetsByConnectivityKey.get(key)
    if (!list) {
      list = []
      sourceNetsByConnectivityKey.set(key, list)
    }
    list.push(sourceNet)
  }

  const eligibleSourceTracesByConnectivityKey = new Map<string, SourceTrace[]>()
  for (const st of sourceTracesEligibleForNetConnections) {
    const keysForTrace = new Set<string>()
    const traceKey = getSourceConnectivityKey(st.source_trace_id)
    if (traceKey) keysForTrace.add(traceKey)
    for (const netId of st.connected_source_net_ids ?? []) {
      const netKey = getSourceConnectivityKey(netId)
      if (netKey) keysForTrace.add(netKey)
    }
    for (const key of keysForTrace) {
      let list = eligibleSourceTracesByConnectivityKey.get(key)
      if (!list) {
        list = []
        eligibleSourceTracesByConnectivityKey.set(key, list)
      }
      list.push(st)
    }
  }

  for (const net of source_nets) {
    const netConnectivityKey = getSourceConnectivityKey(net.source_net_id)
    if (
      !netConnectivityKey ||
      handledNetConnectivityKeys.has(netConnectivityKey)
    ) {
      continue
    }
    handledNetConnectivityKeys.add(netConnectivityKey)

    const connectedSourceNets =
      sourceNetsByConnectivityKey.get(netConnectivityKey) ?? []
    const connectedSourceNetIds = connectedSourceNets.map(
      (sourceNet) => sourceNet.source_net_id,
    )
    const connectedSourceTraces =
      eligibleSourceTracesByConnectivityKey.get(netConnectivityKey) ?? []

    let nominalTraceWidthForConnection: number | undefined
    for (const sourceNet of connectedSourceNets) {
      if (sourceNet.trace_width === undefined) continue
      nominalTraceWidthForConnection = Math.max(
        nominalTraceWidthForConnection ?? 0,
        sourceNet.trace_width,
      )
    }
    for (const sourceTrace of connectedSourceTraces) {
      if (
        sourceTrace.min_trace_thickness === undefined ||
        orderedPathsBySourceTraceId.has(sourceTrace.source_trace_id)
      )
        continue
      nominalTraceWidthForConnection = Math.max(
        nominalTraceWidthForConnection ?? 0,
        sourceTrace.min_trace_thickness,
      )
    }

    // A path without its own width inherits the net's target.
    for (const trace of connectedSourceTraces) {
      const explicitConnections = explicitPathConnectionsBySourceTraceId.get(
        trace.source_trace_id,
      )
      if (!explicitConnections) continue
      for (const connection of explicitConnections) {
        connection.netConnectionName = net.source_net_id
        connection.nominalTraceWidth ??= nominalTraceWidthForConnection
        connection.width ??= nominalTraceWidthForConnection
      }
    }

    const pointsToConnect: SimpleRouteConnection["pointsToConnect"] = []
    const addedPointIds = new Set<string>()
    const connectedPcbPorts: PcbPort[] = []
    for (const st of connectedSourceTraces) {
      const matchedPorts: Array<{ index: number; port: PcbPort }> = []
      const seenSourcePortIds = new Set<string>()
      for (const sourcePortId of st.connected_source_port_ids) {
        if (seenSourcePortIds.has(sourcePortId)) continue
        seenSourcePortIds.add(sourcePortId)
        const ports = pcbPortsBySourcePortId.get(sourcePortId)
        if (!ports) continue
        for (const entry of ports) {
          matchedPorts.push(entry)
        }
      }
      if (matchedPorts.length > 1) {
        matchedPorts.sort((a, b) => a.index - b.index)
      }

      for (const { port: p } of matchedPorts) {
        const routePoint = getPcbPortRoutePoint(p)
        if (addedPointIds.has(routePoint.pointId)) continue
        addedPointIds.add(routePoint.pointId)
        connectedPcbPorts.push(p)
        pointsToConnect.push(routePoint)
      }
    }
    pointsToConnect.push(
      // Hints at explicit path terminals already belong to those paths.
      ...getSrjConnectionPointsFromPcbTraceHints(
        connectedPcbPorts.filter(
          (port) => !explicitPathSourcePortIds.has(port.source_port_id),
        ),
        traceHintsByPcbPortId,
      ),
    )

    const connection: SimpleRouteConnection = {
      name:
        net.source_net_id ??
        sharedConnMap.getNetConnectedToId(net.source_net_id),
      nominalTraceWidth: nominalTraceWidthForConnection,
      width: nominalTraceWidthForConnection,
      pointsToConnect,
    }
    if (pointsToConnect.length === 0) continue

    for (const trace of connectedSourceTraces) {
      if (
        (trace.max_length === undefined && trace.max_via_count === undefined) ||
        trace.connected_source_port_ids.length !== 1 ||
        !trace.connected_source_net_ids.length ||
        sourceTraceIdsAlreadyPreservedAsSrjTraces.has(trace.source_trace_id)
      )
        continue
      const port = pcbPortBySourcePortId.get(
        trace.connected_source_port_ids[0]!,
      )
      if (!port) continue
      const terminal = getPcbPortRoutePoint(port)
      pinToNetConnections.push({
        name: trace.source_trace_id,
        source_trace_id: trace.source_trace_id,
        netConnectionName: connection.name,
        pointsToConnect: [terminal],
        nominalTraceWidth: connection.nominalTraceWidth,
        width: connection.width,
        ...(trace.max_length !== undefined && { maxLength: trace.max_length }),
        ...(trace.max_via_count !== undefined && {
          maxViaCount: trace.max_via_count,
        }),
      })
    }
    connectionsFromNets.push(connection)
    for (const sourceNetId of connectedSourceNetIds) {
      connectionFromNetId.set(sourceNetId, connection)
    }
  }

  const connectionsFromBreakoutPoints: SimpleRouteConnection[] = []

  for (const bp of breakoutPoints) {
    const bpSourcePortId = (bp as any).source_port_id as string | undefined
    const pt = {
      x: bp.x,
      y: bp.y,
      layer: bp.layer ?? "top",
      pointId: bp.pcb_breakout_point_id,
    }

    if (bpSourcePortId) {
      const pcb_port = pcbPortBySourcePortId.get(bpSourcePortId)
      if (!pcb_port) continue

      const portPt = {
        x: pcb_port.x!,
        y: pcb_port.y!,
        layer: (pcb_port.layers?.[0] as any) ?? "top",
        pointId: pcb_port.pcb_port_id,
        pcb_port_id: pcb_port.pcb_port_id,
        port_selector: getPortSelector(
          sourcePortById.get(pcb_port.source_port_id),
        ),
      }

      const isInActiveRoutingGroup = breakoutPointIsInActiveRoutingGroup(bp)
      const isInTransparentChildRoutingGroup =
        !isInActiveRoutingGroup && bp.subcircuit_id === subcircuit_id

      // A subcircuit routes its own [port → breakout point] connection.
      // A transparent breakout adds the same connection to its board-level
      // routing directive, identified by the breakout's pcb_group_id.
      if (isInActiveRoutingGroup || isInTransparentChildRoutingGroup) {
        connectionsFromBreakoutPoints.push({
          name: isInTransparentChildRoutingGroup
            ? `breakout:${bp.pcb_breakout_point_id}`
            : bpSourcePortId,
          source_trace_id: bp.source_trace_id,
          routingPcbGroupId: isInTransparentChildRoutingGroup
            ? bp.pcb_group_id
            : undefined,
          pointsToConnect: [portPt, pt],
        })
        continue
      }

      // Manual breakout point with no cross-boundary trace — create a
      // direct [port, bp] connection as fallback.
      if (!bp.source_trace_id) {
        connectionsFromBreakoutPoints.push({
          name: bpSourcePortId,
          pointsToConnect: [portPt, pt],
        })
      }
      continue
    }

    // Net-based breakout points
    if (bp.source_net_id) {
      const conn = connectionFromNetId.get(bp.source_net_id)
      if (conn) {
        conn.pointsToConnect.push(pt)
      } else {
        connectionsFromBreakoutPoints.push({
          name: bp.source_net_id,
          pointsToConnect: [pt],
        })
      }
    }
  }

  reduceNetConnectionPointsForDifferentialPairPaths({
    netConnections: connectionsFromNets,
    differentialPairConnections: explicitPathConnections,
  })

  // Plane-terminated one-point traces are emitted by directTraceConnections.
  // A net-derived connection needs at least two physical points; breakout-point
  // processing above may have supplied the second point.
  const routableConnectionsFromNets = connectionsFromNets.filter(
    (connection) => connection.pointsToConnect.length >= 2,
  )

  const routableOrExplicitNetNames = new Set<string>()
  for (const net of routableConnectionsFromNets) {
    routableOrExplicitNetNames.add(net.name)
  }
  for (const path of explicitPathConnections) {
    if (path.netConnectionName) {
      routableOrExplicitNetNames.add(path.netConnectionName)
    }
  }

  // ----- 1. Gather all connections we are about to return
  const allConns: SimpleRouteConnection[] = [
    ...directTraceConnections,
    ...routableConnectionsFromNets,
    // Retain each constrained pin-to-net branch alongside the full net so
    // its budget follows that physical pin through net decomposition.
    ...pinToNetConnections.filter(
      (branch) =>
        branch.netConnectionName !== undefined &&
        routableOrExplicitNetNames.has(branch.netConnectionName),
    ),
    ...connectionsFromBreakoutPoints,
  ]
  const defaultTraceWidth = minTraceWidth ?? board?.min_trace_width ?? 0.1
  const preferredTraceWidth =
    nominalTraceWidth ?? board?.default_nominal_trace_width
  const hasMultipleBoards = !subcircuit_id && pcbBoards.length > 1
  const boardsBySubcircuit = new Map<
    NonNullable<PcbBoard["subcircuit_id"]>,
    PcbBoard | null
  >()
  for (const conn of allConns) {
    let connectionDefaultWidth = preferredTraceWidth ?? defaultTraceWidth
    if (hasMultipleBoards && nominalTraceWidth === undefined) {
      const ownerId =
        (conn.source_trace_id &&
          sourceTraceById.get(conn.source_trace_id)?.subcircuit_id) ||
        sourceNetById.get(conn.name)?.subcircuit_id ||
        sourcePortById.get(conn.name)?.subcircuit_id ||
        pcbPortById.get(conn.pointsToConnect[0]?.pcb_port_id ?? "")
          ?.subcircuit_id
      if (ownerId) {
        if (!boardsBySubcircuit.has(ownerId)) {
          boardsBySubcircuit.set(
            ownerId,
            getOwningPcbBoardForSubcircuit(db, ownerId).board,
          )
        }
        const owner = boardsBySubcircuit.get(ownerId)
        connectionDefaultWidth =
          owner?.default_nominal_trace_width ??
          minTraceWidth ??
          owner?.min_trace_width ??
          defaultTraceWidth
      }
    }
    conn.nominalTraceWidth ??= connectionDefaultWidth
    conn.width ??= connectionDefaultWidth
  }

  // Count only copper retained in this routing problem. In particular, a
  // discarded imported route must not join otherwise disconnected pours.
  const retainedCopperElements = subcircuitElements.filter((element) => {
    if (element.type === "pcb_trace") {
      return (
        !element.source_trace_id ||
        preservedSrjTraceByPcbTraceId.has(element.pcb_trace_id)
      )
    }
    if (element.type === "pcb_via") {
      return (
        !ignoreExistingTopLevelPcbRouteState || Boolean(element.subcircuit_id)
      )
    }
    return true
  })
  const { copperConnectedPointGroups } = findFloatingCopper(
    retainedCopperElements,
  )
  if (copperConnectedPointGroups.length > 0) {
    const connectionsByPointId = new Map<string, SimpleRouteConnection[]>()
    for (const connection of allConns) {
      for (const point of connection.pointsToConnect) {
        if (!point.pointId) continue
        let list = connectionsByPointId.get(point.pointId)
        if (!list) {
          list = []
          connectionsByPointId.set(point.pointId, list)
        }
        list.push(connection)
      }
    }
    for (const copperPointIds of copperConnectedPointGroups) {
      const connectedPointIds = new Set(copperPointIds)
      const candidateConnections = new Set<SimpleRouteConnection>()
      for (const pointId of connectedPointIds) {
        const list = connectionsByPointId.get(pointId)
        if (!list) continue
        for (const connection of list) {
          candidateConnections.add(connection)
        }
      }
      for (const connection of candidateConnections) {
        const pointIds = [
          ...new Set(
            connection.pointsToConnect.flatMap((point) =>
              point.pointId && connectedPointIds.has(point.pointId)
                ? [point.pointId]
                : [],
            ),
          ),
        ]
        if (pointIds.length < 2) continue
        connection.externallyConnectedPointIds ??= []
        connection.externallyConnectedPointIds.push(pointIds)
      }
    }
  }

  bounds = expandSrjBoundsToIncludeConnectionPoints({
    bounds,
    connections: allConns,
  })

  const buses: Bus[] = subcircuitComponent?.selectAll<Bus>("bus") ?? []

  const srjDifferentialPairs: SimpleRouteDifferentialPair[] | undefined =
    getDifferentialPairsForSimpleRouteJson({
      srjConnections: allConns,
      differentialPairs,
      sourceTraces,
      subcircuitId: subcircuit_id,
    })

  const srjBuses = getBusesForSimpleRouteJson({
    srjConnections: allConns,
    buses,
    sourceTraces,
    subcircuitId: subcircuit_id,
    planeTerminatedSourceTraceLayers,
    preservedSourceTraceIds: sourceTraceIdsAlreadyPreservedAsSrjTraces,
  })

  if (subcircuit_id) {
    const pointIdToConn = new Map<string, SimpleRouteConnection>()
    for (const conn of allConns) {
      for (const pt of conn.pointsToConnect) {
        if (pt.pointId) pointIdToConn.set(pt.pointId, conn)
      }
    }

    const existingTraces = pcbTraces.filter((t) => {
      return relevantSubcircuitIds?.has(t.subcircuit_id!)
    })

    for (const tr of existingTraces) {
      const tracePortIds = new Set<string>()
      for (const seg of tr.route as any[]) {
        if (seg.start_pcb_port_id) tracePortIds.add(seg.start_pcb_port_id)
        if (seg.end_pcb_port_id) tracePortIds.add(seg.end_pcb_port_id)
      }
      if (tracePortIds.size < 2) continue

      const firstId = tracePortIds.values().next().value
      if (!firstId) continue
      const conn = pointIdToConn.get(firstId)
      if (!conn) continue
      if (![...tracePortIds].every((pid) => pointIdToConn.get(pid) === conn)) {
        continue
      }

      conn.externallyConnectedPointIds ??= []
      conn.externallyConnectedPointIds.push([...tracePortIds])
    }
  }

  const resolvedMinViaHoleDiameter =
    minViaHoleDiameter ?? board?.min_via_hole_diameter
  const resolvedMinViaPadDiameter =
    minViaPadDiameter ?? board?.min_via_pad_diameter
  const resolvedMinTraceToHoleEdgeClearance =
    minTraceToHoleEdgeClearance ?? board?.min_trace_to_hole_edge_clearance
  const resolvedMinTraceToPadEdgeClearance =
    minTraceToPadEdgeClearance ?? board?.min_trace_to_pad_edge_clearance
  const resolvedMinViaEdgeToPadEdgeClearance =
    minViaEdgeToPadEdgeClearance ?? board?.min_via_edge_to_pad_edge_clearance
  const resolvedMinViaHoleEdgeToViaHoleEdgeClearance =
    minViaHoleEdgeToViaHoleEdgeClearance ??
    board?.min_via_hole_edge_to_via_hole_edge_clearance
  const resolvedMinPlatedHoleDrillEdgeToDrillEdgeClearance =
    minPlatedHoleDrillEdgeToDrillEdgeClearance ??
    board?.min_plated_hole_drill_edge_to_drill_edge_clearance
  const resolvedMinPadEdgeToPadEdgeClearance =
    minPadEdgeToPadEdgeClearance ?? board?.min_pad_edge_to_pad_edge_clearance
  const resolvedMinBoardEdgeClearance =
    minBoardEdgeClearance ?? board?.min_board_edge_clearance

  return {
    simpleRouteJson: {
      bounds,
      obstacles,
      connections: allConns,
      differentialPairs: srjDifferentialPairs,
      ...(srjBuses ? { buses: srjBuses } : {}),
      traces:
        preservedRoutedSubcircuitTraces.length > 0
          ? preservedRoutedSubcircuitTraces
          : undefined,
      layerCount: board?.num_layers ?? 2,
      ...(stackup && { layerDepths: getCopperLayerDepths(stackup) }),
      allowBlindAndBuriedVias: board?.allow_blind_and_buried_vias ?? false,
      allowViaInPad: allowViaInPad ?? board?.is_via_in_pad_allowed ?? false,
      minTraceWidth: Math.min(
        defaultTraceWidth,
        ...allConns.map((c) => c.width!),
      ),
      minViaDiameter: resolvedMinViaPadDiameter,
      minViaHoleDiameter: resolvedMinViaHoleDiameter,
      minViaPadDiameter: resolvedMinViaPadDiameter,
      min_via_hole_diameter: resolvedMinViaHoleDiameter,
      min_via_pad_diameter: resolvedMinViaPadDiameter,
      minTraceToPadEdgeClearance: resolvedMinTraceToPadEdgeClearance,
      minTraceToHoleEdgeClearance: resolvedMinTraceToHoleEdgeClearance,
      minViaEdgeToPadEdgeClearance: resolvedMinViaEdgeToPadEdgeClearance,
      minViaHoleEdgeToViaHoleEdgeClearance:
        resolvedMinViaHoleEdgeToViaHoleEdgeClearance,
      minPlatedHoleDrillEdgeToDrillEdgeClearance:
        resolvedMinPlatedHoleDrillEdgeToDrillEdgeClearance,
      minPadEdgeToPadEdgeClearance: resolvedMinPadEdgeToPadEdgeClearance,
      minBoardEdgeClearance: resolvedMinBoardEdgeClearance,
      nominalTraceWidth: preferredTraceWidth,
      outline: getSrjOutlineForRoutingBounds(
        {
          bounds: boardBounds ?? bounds,
          outline: board?.outline?.map((point) => ({ ...point })),
        },
        bounds,
      ),
    },
    connMap: sharedConnMap,
  }
}
