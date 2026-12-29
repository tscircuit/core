import { supportsSharedPlane } from "./supports-shared-plane"
import type { AnyCircuitElement } from "circuit-json"
import type { RoutingPhasePlan } from "../../../components/primitive-components/Group/GroupRoutingPhasePlan"
import { Group_filterSimpleRouteJsonForPhase } from "../../../components/primitive-components/Group/Group_phasedAutoroutingUtils"
import type { LocalAutoroutingStage } from "../local-autorouter-strategies"
import type { SimpleRouteJson } from "../SimpleRouteJson"
import { SharedPlaneAutorouter } from "./SharedPlaneAutorouter"
import { routeSharedPlane } from "./solve"

type Stage = LocalAutoroutingStage & { routingPhasePlan: RoutingPhasePlan }

function supportsStage({
  routingPhasePlan: p,
  autorouterConfig: config,
  strategy,
}: Stage): boolean {
  if (
    config.algorithmFn ||
    config.autorouterVersion ||
    p.reroute ||
    p.getPrecomputedRoutingResult ||
    p.testPointOptions ||
    p.routingPcbGroupId ||
    p.region ||
    p.drcTolerances ||
    p.fanoutRegionPcbGroupId
  )
    return false
  return ["fanout", "bus_lanes", "tscircuit"].includes(strategy.name)
}

// A local plane escape and a matched bus may compete for the same scarce
// via sites. Plan them together before committing any of the phase outputs.
// Never combine independently supplied copper or user-defined algorithms.
export function coordinatePlaneAccess({
  stages,
  input,
  getElements,
}: {
  stages: Stage[]
  input: SimpleRouteJson
  getElements: () => AnyCircuitElement[]
}): void {
  if (!supportsSharedPlane(input) || !stages.every(supportsStage)) return
  // One drill plan cannot satisfy conflicting phase permissions.
  for (const { autorouterConfig } of stages) {
    const override = autorouterConfig.allowViaInPad
    if (override !== undefined && override !== Boolean(input.allowViaInPad))
      return
  }
  const active = stages.filter((s) => !s.usesPreviousStageOutput)
  if (
    !active.some((s) => s.strategy.name === "fanout") ||
    !active.some((s) => s.strategy.name === "bus_lanes")
  )
    return
  const phases = active.map((s) => ({
    srj: Group_filterSimpleRouteJsonForPhase(input, s.routingPhasePlan),
  }))
  if (phases.filter((p) => p.srj.differentialPairs?.length).length !== 1) return
  for (const [index, stage] of active.entries()) {
    const { srj } = phases[index]
    if (
      stage.strategy.name === "fanout" &&
      !srj.buses?.every((b) => b.termination?.type === "plane")
    )
      return
    if (stage.strategy.name === "bus_lanes" && !srj.differentialPairs?.length)
      return
    if (stage.strategy.name !== "bus_lanes" && srj.differentialPairs?.length)
      return
  }
  const elements = getElements()
  if (
    elements.some(
      (e) =>
        e.type === "pcb_keepout" && e.allow_traces && e.shape === "outline",
    )
  )
    return
  const session = { steps: routeSharedPlane({ input, phases, elements }) }
  for (const [index, stage] of active.entries()) {
    const planeStage = stage.strategy.name === "fanout"
    stage.strategy = {
      ...stage.strategy,
      cacheable: false,
      getSolverName: () => "NegotiatedRoutingSolver",
      create: ({ simpleRouteJson }) =>
        new SharedPlaneAutorouter(simpleRouteJson, {
          session,
          index,
          planeStage,
        }),
    }
  }
}
