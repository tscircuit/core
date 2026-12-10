import type { BusLanesPipelineOptions } from "@tscircuit/bus-lanes-solver"
import { DogboneAutorouter } from "@tscircuit/dogbone-solver"
import type { SolverEndedEvent } from "lib/events"
import { BusLanesAutorouter } from "./BusLanesAutorouter"
import type {
  AutorouterProp,
  AutoroutingPhaseProps,
  PlatformConfig,
} from "@tscircuit/props"
import type { SolverName } from "lib/solvers"
import {
  type AutorouterOptions,
  TscircuitAutorouter,
  getAutorouterSolverName,
} from "./CapacityMeshAutorouter"
import { FanoutAutorouter, type FanoutAutorouterMode } from "./FanoutAutorouter"
import type { GenericLocalAutorouter } from "./GenericLocalAutorouter"
import type { PcbComponentTransform } from "./get-pcb-component-transforms-by-id"
import { RotatedDogboneAutorouter } from "./RotatedDogboneAutorouter"
import type { SimpleRouteBounds, SimpleRouteJson } from "./SimpleRouteJson"
import {
  type NormalizedAutorouterConfig,
  getPresetAutoroutingConfig,
} from "./getPresetAutoroutingConfig"

const hasNonOrthogonalDogboneComponent = (
  simpleRouteJson: SimpleRouteJson,
  componentTransformsById?: ReadonlyMap<string, PcbComponentTransform>,
): boolean => {
  if (!componentTransformsById) return false
  for (const connection of simpleRouteJson.connections) {
    for (const point of connection.pointsToConnect) {
      if (!point.pcb_port_id) continue
      const pad = simpleRouteJson.obstacles.find(
        (obstacle) =>
          Boolean(obstacle.componentId) &&
          Math.hypot(obstacle.center.x - point.x, obstacle.center.y - point.y) <
            1e-6,
      )
      const rotation = pad?.componentId
        ? (componentTransformsById.get(pad.componentId)?.rotation ?? 0)
        : 0
      const mod90 = ((rotation % 90) + 90) % 90
      if (mod90 > 1e-6 && Math.abs(mod90 - 90) > 1e-6) {
        return true
      }
      if (pad) break
    }
  }
  return false
}

export interface LocalAutorouterStrategyContext {
  onSolverEnded?: (
    event: Omit<SolverEndedEvent, "type" | "componentName">,
  ) => void
  simpleRouteJson: SimpleRouteJson
  commonAutorouterOptions: AutorouterOptions
  busFanoutDirections?: AutoroutingPhaseProps["busFanoutDirections"]
  fanoutBounds?: SimpleRouteBounds
  fanoutRoutingLayers?: string[]
  hasLaterBusRequest?: boolean
  nextConnections?: SimpleRouteJson["connections"]
  allowBlindAndBuriedVias?: boolean
  componentNamesById?: ReadonlyMap<string, string>
  componentTransformsById?: ReadonlyMap<string, PcbComponentTransform>
  onSolverStarted?: (details: {
    solverName: SolverName
    solverParams: unknown
    solverConstructorArgs: readonly unknown[]
  }) => void
}

export interface LocalAutorouterStrategy {
  /** Keep completed copper fixed in subsequent routing stages. */
  preserveOutputTraces?: boolean
  name: string
  cacheable: boolean
  followUpAutorouter?: AutorouterProp
  getSolverName: (options: AutorouterOptions) => SolverName
  create: (context: LocalAutorouterStrategyContext) => GenericLocalAutorouter
}

export interface LocalAutoroutingStage {
  autorouterConfig: NormalizedAutorouterConfig
  strategy: LocalAutorouterStrategy
  usesPreviousStageOutput: boolean
}

const createTscircuitAutorouterStrategy = (
  name: string,
  strategyOptions: Pick<AutorouterOptions, "useTraceSimplificationSolver">,
): LocalAutorouterStrategy => ({
  name,
  cacheable: true,
  getSolverName: (options) =>
    getAutorouterSolverName({ ...options, ...strategyOptions }),
  create: ({ simpleRouteJson, commonAutorouterOptions, onSolverStarted }) =>
    new TscircuitAutorouter(simpleRouteJson, {
      ...commonAutorouterOptions,
      ...strategyOptions,
      onSolverStarted: (details) =>
        onSolverStarted?.({
          ...details,
          solverConstructorArgs: [details.solverParams],
        }),
    }),
})

const defaultLocalAutorouterStrategy = createTscircuitAutorouterStrategy(
  "tscircuit",
  {},
)
const simplificationLocalAutorouterStrategy = createTscircuitAutorouterStrategy(
  "tscircuit_simplify",
  { useTraceSimplificationSolver: true },
)

const createFanoutAutorouterStrategy = (
  mode: FanoutAutorouterMode,
): LocalAutorouterStrategy => ({
  name: mode,
  cacheable: false,
  followUpAutorouter: "default",
  getSolverName: () => "FanoutSolver",
  create: ({
    simpleRouteJson,
    busFanoutDirections,
    fanoutBounds,
    fanoutRoutingLayers,
    allowBlindAndBuriedVias,
    componentNamesById,
    onSolverStarted,
  }) =>
    new FanoutAutorouter(simpleRouteJson, {
      mode,
      busFanoutDirections,
      fanoutBounds,
      fanoutRoutingLayers,
      allowBlindAndBuriedVias,
      componentNamesById,
      onSolverStarted,
    }),
})

const localAutorouterStrategies = new Map<string, LocalAutorouterStrategy>([
  [
    "single_layer_fanout",
    createFanoutAutorouterStrategy("single_layer_fanout"),
  ],
  ["fanout", createFanoutAutorouterStrategy("fanout")],
  [
    "dogbone",
    {
      name: "dogbone",
      preserveOutputTraces: true,
      followUpAutorouter: "default",
      cacheable: false,
      getSolverName: () => "DogboneFanoutSolver",
      create: ({
        simpleRouteJson,
        fanoutRoutingLayers,
        componentNamesById,
        componentTransformsById,
        onSolverStarted,
        onSolverEnded,
      }) => {
        if (
          hasNonOrthogonalDogboneComponent(
            simpleRouteJson,
            componentTransformsById,
          )
        ) {
          return new RotatedDogboneAutorouter(
            {
              input: simpleRouteJson,
              fanoutRoutingLayers,
              componentNamesById,
              componentTransformsById,
            },
            { onSolverStarted, onSolverEnded },
          )
        }
        return new DogboneAutorouter(
          { input: simpleRouteJson, fanoutRoutingLayers },
          { onSolverStarted, onSolverEnded },
        )
      },
    },
  ],
  [
    "bus_lanes",
    {
      name: "bus_lanes",
      preserveOutputTraces: true,
      cacheable: false,
      getSolverName: () => "BusLanesPipelineSolver",
      create: ({
        simpleRouteJson,
        hasLaterBusRequest,
        nextConnections,
        onSolverStarted,
      }) => {
        const options: BusLanesPipelineOptions = {
          reserveEscapeSites: "auto",
          hasLaterBusRequest,
        }
        // Access reservations are input to the bus search only. The next
        // phase retains ownership of all of its connections.
        const request = {
          ...simpleRouteJson,
          pendingRoutingAccess: nextConnections?.length
            ? [{ connections: nextConnections }]
            : undefined,
        }
        onSolverStarted?.({
          solverName: "BusLanesPipelineSolver",
          solverParams: request,
          solverConstructorArgs: [request, options],
        })
        return new BusLanesAutorouter(request, options)
      },
    },
  ],
  ["simplify", simplificationLocalAutorouterStrategy],
])

export const getLocalAutorouterStrategy = (
  preset: NormalizedAutorouterConfig["preset"],
): LocalAutorouterStrategy =>
  localAutorouterStrategies.get(preset ?? "") ?? defaultLocalAutorouterStrategy

export const getLocalAutoroutingStages = (
  autorouterConfig: NormalizedAutorouterConfig,
  platformConfig?: PlatformConfig,
): LocalAutoroutingStage[] => {
  const strategy = getLocalAutorouterStrategy(autorouterConfig.preset)
  const stages: LocalAutoroutingStage[] = [
    {
      autorouterConfig,
      strategy,
      usesPreviousStageOutput: false,
    },
  ]

  // A custom algorithm returns final traces and may omit a transformed SRJ.
  // Only the built-in preset supplies the problem for its follow-up stage.
  if (strategy.followUpAutorouter && !autorouterConfig.algorithmFn) {
    const followUpAutorouterConfig = getPresetAutoroutingConfig(
      strategy.followUpAutorouter,
      platformConfig,
    )
    stages.push({
      autorouterConfig: followUpAutorouterConfig,
      strategy: getLocalAutorouterStrategy(followUpAutorouterConfig.preset),
      usesPreviousStageOutput: true,
    })
  }

  return stages
}
