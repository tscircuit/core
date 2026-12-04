import type { ReactElement } from "react"
import { NativePart } from "@tscircuit/core-ddr-benchmark/circuits/native-part"
import type { BoardProps, BusProps } from "@tscircuit/props"
import type { SimpleRouteJson } from "lib/utils/autorouting/SimpleRouteJson"

/** The native board fields the DDR benchmark's routing attempt uses. */
export type NativeDdrSource = {
  title: string
  width: number
  height: number
  layers: BoardProps["layers"]
  rules: {
    widths: number[]
    appliedGlobalClearance: number
    viaPad: number
    viaDrill: number
  }
  signalLayers: BusProps["pcbAllowedLayers"]
  parts: Parameters<typeof NativePart>[0]["part"][]
  traces: {
    name: string
    path: string[]
    width: number
    group: string
  }[]
}

/** A native DDR board routed as the DDR benchmark routes it: one bus-lanes
 * phase per byte group in name order, then the remaining signals. Native
 * board-world points in mm, +X right, +Y up and +Z above.
 * `captureFirstPhase` receives Core's request for the first phase in place of
 * its router.
 */
export function NativeDdrRoutingBoard({
  source,
  captureFirstPhase,
}: {
  source: NativeDdrSource
  captureFirstPhase?: (simpleRouteJson: SimpleRouteJson) => Promise<never>
}): ReactElement {
  const byteGroups = [...new Set(source.traces.map((trace) => trace.group))]
    .filter((group) => group !== "remaining")
    .sort()
  const phaseNames = [...byteGroups, "remaining"]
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
          autorouter={
            byteGroups.includes(phaseName) ? "bus_lanes" : "auto_local"
          }
          algorithmFn={phaseIndex === 0 ? captureFirstPhase : undefined}
          connections={source.traces
            .filter((trace) => trace.group === phaseName)
            .flatMap((trace) => trace.path)}
        />
      ))}
      {source.traces.map((trace) => (
        <net
          name={trace.name}
          connectsTo={trace.path}
          nominalTraceWidth={trace.width}
          routingPhaseIndex={phaseNames.indexOf(trace.group)}
        />
      ))}
      {byteGroups.map((group) => (
        <bus
          name={`DDR_BUS_${group}`}
          routingPhaseIndex={phaseNames.indexOf(group)}
          connections={source.traces
            .filter((trace) => trace.group === group)
            .map((trace) => trace.path[0])}
          pcbAllowedLayers={source.signalLayers}
        />
      ))}
    </board>
  )
}
