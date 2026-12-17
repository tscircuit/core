import type { SourcePort, SourceTrace } from "circuit-json"
import type { DifferentialPair } from "./DifferentialPair"
import type { Port } from "./Port/Port"
import type { Trace } from "./Trace/Trace"

type ConnectionPolarity = "positive" | "negative"
type SourceComponentId = NonNullable<SourcePort["source_component_id"]>

type ResolvedPointToPointConnection = {
  sourceTraceIds: SourceTrace["source_trace_id"][]
  sourcePorts: SourcePort[]
  sourceTraceName?: string
  ordered?: boolean
}

const resolvePointToPointConnection = (
  differentialPair: DifferentialPair,
  connectionSelector: string,
): ResolvedPointToPointConnection | undefined => {
  const { db } = differentialPair.root!
  const subcircuit = differentialPair.getSubcircuit()
  const subcircuitSourceTraces = db.source_trace
    .list()
    .filter(
      (sourceTrace) => sourceTrace.subcircuit_id === subcircuit.subcircuit_id,
    )
  const matchingSourceTraces = subcircuitSourceTraces.filter(
    (sourceTrace) => sourceTrace.name === connectionSelector,
  )

  // A named trunk or ordered path may share its net with termination taps. Its
  // differential constraint applies to that path, not to every net branch.
  const namedSourceTrace = matchingSourceTraces[0]
  if (matchingSourceTraces.length === 1 && namedSourceTrace) {
    const ids = namedSourceTrace.connected_source_port_ids
    const ordered =
      ids.length > 2 &&
      new Set(ids).size === ids.length &&
      subcircuit
        .selectAll<Trace>("trace")
        .some(
          (trace) =>
            trace.source_trace_id === namedSourceTrace.source_trace_id &&
            trace._parsedProps.name === connectionSelector &&
            "path" in trace.props,
        )
    if (ids.length === 2 || ordered) {
      return {
        sourceTraceIds: [namedSourceTrace.source_trace_id],
        sourcePorts: ids.map((id) => db.source_port.get(id)!).filter(Boolean),
        sourceTraceName: connectionSelector,
        ordered,
      }
    }
  }
  const connectivityMapKeys = new Set<string>()

  if (matchingSourceTraces.length > 0) {
    for (const sourceTrace of matchingSourceTraces) {
      if (sourceTrace.subcircuit_connectivity_map_key) {
        connectivityMapKeys.add(sourceTrace.subcircuit_connectivity_map_key)
      }
    }
  } else {
    const selectedPort = subcircuit.selectOne<Port>(connectionSelector, {
      type: "port",
    })
    if (selectedPort?.source_port_id) {
      const sourcePort = db.source_port.get(selectedPort.source_port_id)
      if (sourcePort?.subcircuit_connectivity_map_key) {
        connectivityMapKeys.add(sourcePort.subcircuit_connectivity_map_key)
      }
    }
  }

  if (connectivityMapKeys.size !== 1) return undefined
  const connectivityMapKey = connectivityMapKeys.values().next().value
  if (!connectivityMapKey) return undefined

  const sourcePorts = db.source_port
    .list()
    .filter(
      (sourcePort) =>
        sourcePort.subcircuit_connectivity_map_key === connectivityMapKey,
    )
  return {
    sourceTraceIds: subcircuitSourceTraces
      .filter(
        (trace) => trace.subcircuit_connectivity_map_key === connectivityMapKey,
      )
      .map((trace) => trace.source_trace_id),
    sourcePorts,
    sourceTraceName:
      matchingSourceTraces.length > 0 ? connectionSelector : undefined,
  }
}

const formatTerminalPinList = (terminalPinSelectors: string[]): string => {
  if (terminalPinSelectors.length <= 1) return terminalPinSelectors.join("")
  if (terminalPinSelectors.length === 2) {
    return `${terminalPinSelectors[0]} and ${terminalPinSelectors[1]}`
  }
  return `${terminalPinSelectors.slice(0, -1).join(", ")}, and ${terminalPinSelectors.at(-1)}`
}

const getTerminalPinSelector = (
  sourcePort: SourcePort,
  sourceComponentsById: Map<SourceComponentId, { name: string }>,
): string => {
  let sourceComponent: { name: string } | undefined
  if (sourcePort.source_component_id) {
    sourceComponent = sourceComponentsById.get(sourcePort.source_component_id)
  }
  if (!sourceComponent?.name) return sourcePort.source_port_id

  const portName =
    sourcePort.most_frequently_referenced_by_name ?? sourcePort.name
  return `.${sourceComponent.name} > .${portName}`
}

const getPointToPointWarningMessage = ({
  differentialPairName,
  connectionPolarity,
  connectionSelector,
  sourceTraceName,
  terminalPinSelectors,
}: {
  differentialPairName: string
  connectionPolarity: ConnectionPolarity
  connectionSelector: string
  sourceTraceName?: string
  terminalPinSelectors: string[]
}): string => {
  const terminalList = formatTerminalPinList(terminalPinSelectors)
  const terminalListDescription = terminalList ? `: ${terminalList}` : ""

  if (sourceTraceName && terminalPinSelectors.length > 2) {
    return `Differential pair "${differentialPairName}" ${connectionPolarity}Connection uses the ambiguous trace name "${sourceTraceName}": its connection has more than 2 terminal pins${terminalListDescription}.`
  }

  return `Differential pair "${differentialPairName}" ${connectionPolarity}Connection="${connectionSelector}" is not point-to-point: expected exactly 2 terminal pins, found ${terminalPinSelectors.length}${terminalListDescription}.`
}

export const DifferentialPair_doInitialSourceDesignRuleChecks = (
  differentialPair: DifferentialPair,
): void => {
  const { db } = differentialPair.root!

  const sourceComponentsById = new Map<SourceComponentId, { name: string }>()
  for (const sourceComponent of db.source_component.list()) {
    sourceComponentsById.set(sourceComponent.source_component_id, {
      name: sourceComponent.name,
    })
  }

  const memberTraceIds: SourceTrace["source_trace_id"][] = []
  const members: Partial<
    Record<ConnectionPolarity, ResolvedPointToPointConnection>
  > = {}
  let resolvedPolarityCount = 0
  for (const connectionPolarity of ["positive", "negative"] as const) {
    let connectionSelector = differentialPair._parsedProps.negativeConnection
    if (connectionPolarity === "positive") {
      connectionSelector = differentialPair._parsedProps.positiveConnection
    }

    const resolvedConnection = resolvePointToPointConnection(
      differentialPair,
      connectionSelector,
    )
    if (!resolvedConnection) continue
    resolvedPolarityCount++
    memberTraceIds.push(...resolvedConnection.sourceTraceIds)

    const terminalSourcePorts = resolvedConnection.sourcePorts
    if (terminalSourcePorts.length === 2 || resolvedConnection.ordered) {
      // A conductor may consist of multiple source traces joined through a net.
      // One resolved member identifies its polarity; source_trace_ids retains
      // every fragment for connectivity consumers.
      members[connectionPolarity] = resolvedConnection
      continue
    }
    let warningSourceComponentId = ""
    const firstTerminalSourcePort = terminalSourcePorts[0]
    if (firstTerminalSourcePort) {
      if (!firstTerminalSourcePort.source_component_id) {
        throw new Error(
          `Differential pair "${differentialPair.name}" resolved terminal port "${firstTerminalSourcePort.source_port_id}" without a source_component_id`,
        )
      }
      warningSourceComponentId = firstTerminalSourcePort.source_component_id
    }

    const terminalPinSelectors = terminalSourcePorts
      .map((sourcePort) =>
        getTerminalPinSelector(sourcePort, sourceComponentsById),
      )
      .sort((selectorA, selectorB) => selectorA.localeCompare(selectorB))
    db.source_property_ignored_warning.insert({
      source_component_id: warningSourceComponentId,
      property_name: `${connectionPolarity}Connection`,
      error_type: "source_property_ignored_warning",
      message: getPointToPointWarningMessage({
        differentialPairName: differentialPair.name,
        connectionPolarity,
        connectionSelector,
        sourceTraceName: resolvedConnection.sourceTraceName,
        terminalPinSelectors,
      }),
      subcircuit_id:
        differentialPair.getSubcircuit().subcircuit_id ?? undefined,
    })
  }
  // Export resolved membership for Circuit JSON consumers such as net inspection.
  // Both polarities must resolve; existing validation still handles invalid selectors.
  if (resolvedPolarityCount === 2 && memberTraceIds.length > 0) {
    const { positive, negative } = members
    const isOrdered = positive?.ordered && negative?.ordered
    const validPair =
      positive &&
      negative &&
      positive.sourcePorts.length === negative.sourcePorts.length
    const coupledHopIndex = isOrdered
      ? getUsbCoupledHopIndex(
          differentialPair,
          positive.sourcePorts,
          negative.sourcePorts,
        )
      : undefined
    db.source_bus.insert({
      name: differentialPair.name,
      source_trace_ids: [...new Set(memberTraceIds)],
      max_length_skew:
        differentialPair._parsedProps.maxLengthSkew ??
        (isOrdered ? 0.1 : undefined),
      target_differential_impedance:
        differentialPair._parsedProps.targetDifferentialImpedance,
      ...(validPair
        ? {
            differential_pair: {
              positive_source_trace_id: positive.sourceTraceIds[0]!,
              negative_source_trace_id: negative.sourceTraceIds[0]!,
              ...(coupledHopIndex !== undefined && {
                coupled_hop_index: coupledHopIndex,
              }),
              trace_gap: differentialPair._parsedProps.pcbTraceGap,
              max_uncoupled_length:
                differentialPair._parsedProps.maxUncoupledLength,
            },
          }
        : {}),
      subcircuit_id:
        differentialPair.getSubcircuit().subcircuit_id ?? undefined,
    })
  }
}

// The first hop joins the reversible contacts. Only the second hop runs
// from the connector to the receiver. Other ordered chains keep every hop.
function getUsbCoupledHopIndex(
  pair: DifferentialPair,
  positive: SourcePort[],
  negative: SourcePort[],
) {
  if (positive.length !== 3 || negative.length !== 3) return
  const connectorId = positive[0]!.source_component_id
  const receiverId = positive[2]!.source_component_id
  if (
    !connectorId ||
    !receiverId ||
    receiverId === connectorId ||
    negative[2]!.source_component_id !== receiverId ||
    positive[2]!.source_port_id === negative[2]!.source_port_id ||
    [positive[1], negative[0], negative[1]].some(
      (port) => port?.source_component_id !== connectorId,
    )
  )
    return
  const connector = pair.root!.db.source_component.get(connectorId)
  if (connector?.ftype !== "simple_connector" || connector.standard !== "usb_c")
    return
  const contactOrder = (ports: SourcePort[], signal: string) =>
    ["12", "21"].find((order) =>
      [...order].every((side, i) =>
        ports[i]!.port_hints?.includes(signal + side),
      ),
    )
  const dp = contactOrder(positive, "DP")
  const dm = contactOrder(negative, "DM")
  if (contactOrder(positive, "DM") && contactOrder(negative, "DP")) {
    throw new Error(
      `Differential pair "${pair.name}" positiveConnection must use USB-C DP and negativeConnection must use DM`,
    )
  }
  if (!dp || !dm) return
  if (dp !== dm)
    throw new Error(
      `Differential pair "${pair.name}" must list USB-C DP and DM contacts in the same order`,
    )
  return 1
}
