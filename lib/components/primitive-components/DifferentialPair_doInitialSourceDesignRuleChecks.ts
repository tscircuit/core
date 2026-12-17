import type { SourcePort, SourceTrace } from "circuit-json"
import type { DifferentialPair } from "./DifferentialPair"
import type { Port } from "./Port/Port"

type ConnectionPolarity = "positive" | "negative"
type SourceComponentId = NonNullable<SourcePort["source_component_id"]>

type ResolvedPointToPointConnection = {
  sourceTraceIds: SourceTrace["source_trace_id"][]
  sourcePorts: SourcePort[]
  sourceTraceName?: string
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

  // A named two-terminal trunk may share its net with termination taps. Its
  // differential constraint applies to that path, not to every net branch.
  const namedSourceTrace = matchingSourceTraces[0]
  if (
    matchingSourceTraces.length === 1 &&
    namedSourceTrace?.connected_source_port_ids.length === 2
  ) {
    return {
      sourceTraceIds: [namedSourceTrace.source_trace_id],
      sourcePorts: db.source_port
        .list()
        .filter((sourcePort) =>
          namedSourceTrace.connected_source_port_ids.includes(
            sourcePort.source_port_id,
          ),
        ),
      sourceTraceName: connectionSelector,
    }
  }
  let selectedPortId: string | undefined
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
      selectedPortId = selectedPort.source_port_id
      differentialPair.resolvedPortTraces.set(connectionSelector, undefined)
      const sourcePort = db.source_port.get(selectedPortId)
      if (sourcePort?.subcircuit_connectivity_map_key) {
        connectivityMapKeys.add(sourcePort.subcircuit_connectivity_map_key)
      }
    }
  }

  if (connectivityMapKeys.size !== 1) return undefined
  const connectivityMapKey = connectivityMapKeys.values().next().value
  if (!connectivityMapKey) return undefined

  let traces = subcircuitSourceTraces.filter(
    (trace) => trace.subcircuit_connectivity_map_key === connectivityMapKey,
  )
  let sourcePorts = db.source_port
    .list()
    .filter(
      (port) => port.subcircuit_connectivity_map_key === connectivityMapKey,
    )
  if (selectedPortId) {
    // A reversible connector ties two contacts on each signal. Count only
    // the terminals of external paths, including branches at the far end.
    const contacts = new Set([selectedPortId])
    traces = traces.filter((trace) => {
      const [a, b] = trace.connected_source_port_ids
      if (!a || !b || trace.connected_source_port_ids.length !== 2) return true
      const component = db.source_port.get(a)?.source_component_id
      if (
        !component ||
        component !== db.source_port.get(b)?.source_component_id
      )
        return true
      if (a === selectedPortId) contacts.add(b)
      if (b === selectedPortId) contacts.add(a)
      return false
    })
    const terminals = new Set(
      traces.flatMap((t) => t.connected_source_port_ids),
    )
    sourcePorts = sourcePorts.filter((p) => terminals.has(p.source_port_id))
    if (!sourcePorts.some((p) => contacts.has(p.source_port_id)))
      return undefined
    if (sourcePorts.length === 2 && traces.length === 1) {
      differentialPair.resolvedPortTraces.set(
        connectionSelector,
        traces[0]!.source_trace_id,
      )
    }
  }
  return {
    sourceTraceIds: traces.map((trace) => trace.source_trace_id),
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

  differentialPair.resolvedPortTraces.clear()
  differentialPair.skipRouting = false
  const memberTraceIds: SourceTrace["source_trace_id"][] = []
  const pointToPointTraceIds: Partial<
    Record<ConnectionPolarity, SourceTrace["source_trace_id"]>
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
    if (terminalSourcePorts.length === 2) {
      // A conductor may consist of multiple source traces joined through a net.
      // One resolved member identifies its polarity; source_trace_ids retains
      // every fragment for connectivity consumers.
      pointToPointTraceIds[connectionPolarity] =
        resolvedConnection.sourceTraceIds[0]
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
  if (
    differentialPair.resolvedPortTraces.size === 2 &&
    (!pointToPointTraceIds.positive ||
      !pointToPointTraceIds.negative ||
      db.source_bus
        .list()
        .some(
          ({ differential_pair: pair }) =>
            pair?.positive_source_trace_id === pointToPointTraceIds.positive &&
            pair?.negative_source_trace_id === pointToPointTraceIds.negative,
        ))
  ) {
    differentialPair.skipRouting = true
    return
  }
  // Export resolved membership for Circuit JSON consumers such as net inspection.
  // Both polarities must resolve; existing validation still handles invalid selectors.
  if (resolvedPolarityCount === 2 && memberTraceIds.length > 0) {
    db.source_bus.insert({
      name: differentialPair.name,
      source_trace_ids: [...new Set(memberTraceIds)],
      max_length_skew: differentialPair._parsedProps.maxLengthSkew,
      target_differential_impedance:
        differentialPair._parsedProps.targetDifferentialImpedance,
      ...(pointToPointTraceIds.positive && pointToPointTraceIds.negative
        ? {
            differential_pair: {
              positive_source_trace_id: pointToPointTraceIds.positive,
              negative_source_trace_id: pointToPointTraceIds.negative,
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
