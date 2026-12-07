import type { ReactElement } from "react"
import { getDdrRoutingBuses } from "@tscircuit/core-ddr-benchmark/circuits/ddr-constraints"
import { NativePart } from "@tscircuit/core-ddr-benchmark/circuits/native-part"
import type { NativeDdrSource } from "tests/fixtures/native-ddr-routing-board"

type DdrConstraintsSource = Parameters<typeof getDdrRoutingBuses>[0]

/** The native board fields the DDR benchmark's length-matched attempt uses. */
export type NativeDdrMatchedSource = Omit<NativeDdrSource, "traces"> &
  Pick<DdrConstraintsSource, "id"> & {
    traces: (NativeDdrSource["traces"][number] &
      DdrConstraintsSource["traces"][number])[]
  }

/** A native DDR board routed as the DDR benchmark's length-matched attempt
 * routes it, for a board whose byte groups route in separate phases: one
 * bus-lanes phase per byte group in name order, then one per length-matched
 * bus outside the bytes, then the remaining signals. A length-matched bus
 * takes its nets into its phase. Native board-world points in mm, +X right,
 * +Y up and +Z above. */
export function NativeDdrMatchedBoard({
  source,
}: {
  source: NativeDdrMatchedSource
}): ReactElement {
  const byteGroups = [...new Set(source.traces.map((trace) => trace.group))]
    .filter((group) => group !== "remaining")
    .sort()
  const phasedBuses = getDdrRoutingBuses(source).map(({ group, ...bus }) => {
    const isLengthConstrained =
      bus.minLength !== undefined ||
      bus.maxLength !== undefined ||
      bus.maxLengthSkew !== undefined
    const memberTraces = isLengthConstrained
      ? source.traces.filter((trace) =>
          trace.path.some((selector) => bus.connections.includes(selector)),
        )
      : []
    const byteGroup = byteGroups.includes(group)
      ? group
      : memberTraces.find((trace) => byteGroups.includes(trace.group))?.group
    return {
      bus,
      memberTraces,
      phaseName: isLengthConstrained
        ? (byteGroup ?? `match_${bus.name}`)
        : group,
    }
  })
  const phasedTraces = source.traces.map((trace) => ({
    trace,
    phaseName:
      phasedBuses.findLast((phasedBus) =>
        phasedBus.memberTraces.includes(trace),
      )?.phaseName ?? trace.group,
  }))
  const phaseNames = [
    ...new Set([
      ...byteGroups,
      ...phasedBuses
        .map((phasedBus) => phasedBus.phaseName)
        .filter((phaseName) => phaseName !== "remaining"),
    ]),
    "remaining",
  ].filter((phaseName) =>
    phasedTraces.some((phasedTrace) => phasedTrace.phaseName === phaseName),
  )
  return (
    <board
      title={source.title}
      width={source.width}
      height={source.height}
      layers={source.layers}
      schematicDisabled
      routeRemaining={false}
      isViaInPadAllowed={false}
      minTraceWidth={Math.min(...source.rules.widths)}
      minTraceToPadEdgeClearance={source.rules.appliedGlobalClearance}
      minViaEdgeToPadEdgeClearance={source.rules.appliedGlobalClearance}
      minViaPadDiameter={source.rules.viaPad}
      minViaHoleDiameter={source.rules.viaDrill}
    >
      {source.parts.map((part) => (
        <NativePart key={part.name} part={part} />
      ))}
      {phaseNames.map((phaseName, phaseIndex) => (
        <autoroutingphase
          key={phaseName}
          name={phaseName}
          phaseIndex={phaseIndex}
          autorouter={phaseName === "remaining" ? "auto_local" : "bus_lanes"}
          connections={phasedTraces
            .filter((phasedTrace) => phasedTrace.phaseName === phaseName)
            .flatMap((phasedTrace) => phasedTrace.trace.path)}
        />
      ))}
      {phasedTraces.map(({ trace, phaseName }) => (
        <net
          name={trace.name}
          connectsTo={trace.path}
          nominalTraceWidth={trace.width}
          routingPhaseIndex={phaseNames.indexOf(phaseName)}
        />
      ))}
      {phasedBuses.map(({ bus, phaseName }) => (
        <bus
          {...bus}
          routingPhaseIndex={phaseNames.indexOf(phaseName)}
          pcbAllowedLayers={source.signalLayers}
        />
      ))}
    </board>
  )
}
