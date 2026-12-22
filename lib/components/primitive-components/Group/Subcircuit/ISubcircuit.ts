import type { AutorouterConfig, subcircuitGroupProps } from "@tscircuit/props"
import type { AnyCircuitElement } from "circuit-json"
import type { NormalComponent } from "lib/components/base-components/NormalComponent/NormalComponent"
import type { PrimitiveComponent } from "lib/components/base-components/PrimitiveComponent"
import { z } from "zod"
import type { RoutingPhasePlan } from "../GroupRoutingPhasePlan"
import type { Port } from "../../Port"
import type { Trace } from "../../Trace/Trace"

export type SourceRenderTraceCache = WeakMap<Trace[], Map<Port, Trace[]>>

export interface ISubcircuit extends PrimitiveComponent {
  _isLegacyAutorouterDisabled(): boolean
  _shouldUseTraceByTraceRouting(): boolean
  _getRoutingPhasePlans(): RoutingPhasePlan[]
  _parsedProps: z.infer<typeof subcircuitGroupProps>
  _getAutorouterConfig(): AutorouterConfig
  _isAutoJumperAutorouter(autorouterConfig?: AutorouterConfig): boolean
  getNextAvailableName(elm: PrimitiveComponent): string
  _getSubcircuitLayerCount(): number
  subcircuit_id: string | null
  getNormalComponentNameMap?: () => Map<string, NormalComponent[]>
  _isInflatedFromCircuitJson: boolean
  _isIsolatedSubcircuit: boolean
  _isolatedCircuitJson: AnyCircuitElement[] | null
  _normalComponentNameMap: Map<string, NormalComponent[]> | null
  _sourceRenderTraceCache?: SourceRenderTraceCache
  getSubcircuitPropHash?(): string
}
