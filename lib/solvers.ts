import {
  BusLanesPipelineSolver,
  BusLanesSolver,
} from "@tscircuit/bus-lanes-solver"
import {
  AssignableAutoroutingPipeline2,
  AssignableAutoroutingPipeline3,
  AutoroutingPipeline1_OriginalUnravel,
  AutoroutingPipelineSolver,
  AutoroutingPipelineSolver3_HgPortPointPathing,
  AutoroutingPipelineSolver4,
  AutoroutingPipelineSolver5,
  AutoroutingPipelineSolver7_MultiGraph,
  AutoroutingPipelineSolver8,
  AutoroutingPipelineSolver9_Networked,
  AutoroutingPipelineSolver9_PreloadedTraceGraph,
  AutoroutingPipelineSolver11_Simplification,
  NegotiatedRoutingSolver,
} from "@tscircuit/capacity-autorouter"
import { CopperPourPipelineSolver } from "@tscircuit/copper-pour-solver"
import { CreateFdmEnclosureSolver } from "@tscircuit/create-fdm-enclosure"
import { FanoutSolver } from "@tscircuit/fanout-solver"
import { ImplicitCopperPourPipelineSolver } from "@tscircuit/implicit-copper-pour-solver/lib/index"
import { LayoutPipelineSolver } from "@tscircuit/matchpack"
import { SchematicTracePipelineSolver } from "@tscircuit/schematic-trace-solver"
import { ViaStitchSolver } from "@tscircuit/via-stitch-solver"
import { PackSolver2 } from "calculate-packing"

import { DogboneFanoutSolver } from "./utils/autorouting/DogboneFanoutSolver"

export const SOLVERS = {
  DogboneFanoutSolver,
  BusLanesSolver,
  BusLanesPipelineSolver,
  PackSolver2,
  LayoutPipelineSolver,
  AutoroutingPipelineSolver,
  NegotiatedRoutingSolver,
  AssignableAutoroutingPipeline2,
  AssignableAutoroutingPipeline3,
  AutoroutingPipeline1_OriginalUnravel,
  AutoroutingPipelineSolver3_HgPortPointPathing,
  AutoroutingPipelineSolver4,
  AutoroutingPipelineSolver5,
  AutoroutingPipelineSolver7_MultiGraph,
  AutoroutingPipelineSolver8,
  AutoroutingPipelineSolver9_PreloadedTraceGraph,
  AutoroutingPipelineSolver9_Networked,
  AutoroutingPipelineSolver11_Simplification,
  CopperPourPipelineSolver,
  CreateFdmEnclosureSolver,
  FanoutSolver,
  ImplicitCopperPourPipelineSolver,
  SchematicTracePipelineSolver,
  ViaStitchSolver,
}

export type SolverName = keyof typeof SOLVERS
