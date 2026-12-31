import type { Trace as BusLanesTrace } from "@tscircuit/bus-lanes-solver"
import {
  type SimpleRouteJson as AutorouterSimpleRouteJson,
  type RerouteRectRegion,
  convertSrjToGraphicsObject,
  getRerouteSimpleRouteJson,
  reconnectReroutedSimpleRouteJsonRegion,
} from "@tscircuit/capacity-autorouter"
import type { CircuitJsonUtilObjects } from "@tscircuit/circuit-json-util"
import { type Box, getBoundsFromPoints } from "@tscircuit/math-utils"
import {
  type AutorouterConfig,
  type AutorouterProp,
  type SchematicPortArrangement,
  type SubcircuitGroupProps,
  groupProps,
} from "@tscircuit/props"
import {
  type AnyCircuitElement,
  type LayerRef,
  type PcbTrace,
  type PcbVia,
  type SchematicComponent,
  type SchematicPort,
  distance,
} from "circuit-json"
import Debug from "debug"
import type { GraphicsObject } from "graphics-debug"
import { TestPointAutorouter } from "lib/utils/autorouting/TestPointAutorouter"
import { getCopperLayerDepths } from "lib/utils/autorouting/getCopperLayerDepths"
import {
  type ConnectedRoutedTestPoint,
  materializeRoutedTestPoints,
} from "lib/utils/autorouting/materialize-routed-test-points"
import { coordinatePlaneAccess } from "lib/utils/autorouting/shared-plane-routing/shared-plane-strategy"
import { warnIfAutorouterTraceClearanceIsSet } from "lib/utils/autorouting/warn-if-autorouter-trace-clearance-is-set"
import { withFixedTraces } from "lib/utils/autorouting/with-fixed-traces"
import { withRoutedPathTerminals } from "lib/utils/autorouting/with-routed-path-terminals"
import { formatPcbDisplayOffset } from "lib/utils/format-pcb-display-offset"
import { getOwningPanel } from "lib/utils/panels/get-owning-panel"
import { assignSchematicNetLabelSuperscripts } from "lib/utils/schematic/assign-schematic-net-label-superscripts"
import { getTraceLength } from "../Trace/trace-utils/compute-trace-length"
import { getAutoroutingPhasePcbTracePaths } from "./get-autorouting-phase-pcb-trace-paths"

import type { PrimitiveComponent } from "lib/components/base-components/PrimitiveComponent"
import { isAssemblyDeviceContainer } from "lib/components/base-components/is-assembly-device-container"
import { AutorouterError } from "lib/errors/AutorouterError"
import type { AutorouterOptions } from "lib/utils/autorouting/CapacityMeshAutorouter"
import { FanoutAutorouter } from "lib/utils/autorouting/FanoutAutorouter"
import type { GenericLocalAutorouter } from "lib/utils/autorouting/GenericLocalAutorouter"
import type {
  SimpleRouteBounds,
  SimpleRouteJson,
  SimplifiedPcbTrace,
} from "lib/utils/autorouting/SimpleRouteJson"
import { pcbViasSharePhysicalHole } from "lib/utils/autorouting/compare-pcb-vias"
import { createSourceTracesFromOffboardConnections } from "lib/utils/autorouting/createSourceTracesFromOffboardConnections"
import {
  type PcbTraceRoutePointWithSrjMetadata,
  getCircuitJsonPcbTraceRoute,
} from "lib/utils/autorouting/get-circuit-json-pcb-trace-route"
import { getFanoutBoundaryPointSpacing } from "lib/utils/autorouting/get-fanout-boundary-point-spacing"
import { getPcbComponentNamesById } from "lib/utils/autorouting/get-pcb-component-names-by-id"
import {
  type LegacyAutorouterPreset,
  type NormalizedAutorouterConfig,
  getLegacyAutorouterPreset,
  getPresetAutoroutingConfig,
} from "lib/utils/autorouting/getPresetAutoroutingConfig"
import { getLocalAutoroutingStages } from "lib/utils/autorouting/local-autorouter-strategies"
import { RoutingPhasePreparationError } from "lib/utils/autorouting/routing-phase-preparation-error"
import { shouldSkipAutoroutingBecauseOfPlacementErrors } from "lib/utils/autorouting/should-skip-autorouting-because-of-placement-errors"
import { shouldSkipAutoroutingBecauseOfTraceLengthViolations } from "lib/utils/autorouting/should-skip-autorouting-because-of-trace-length-violations"
import { storePcbDifferentialPairPhaseSkew } from "lib/utils/circuit-json/store-pcb-differential-pair-phase-skew"
import { getBoundsOfPcbComponents } from "lib/utils/get-bounds-of-pcb-components"
import { getAutoroutedViaLayers } from "lib/utils/getViaSpanLayers"
import {
  GROUND_NET_REGEX,
  POWER_NET_REGEX,
} from "lib/utils/gnd-power-net-regex"
import { getRoutePointPosition } from "lib/utils/pcb-trace-route-point-utils"
import { getViaDiameterDefaults } from "lib/utils/pcbStyle/getViaDiameterDefaults"
import { getSimpleRouteJsonFromCircuitJson } from "lib/utils/public-exports"
import {
  getReversedPcbTraceRouteIndices,
  reversePcbTraceRoute,
} from "lib/utils/reverse-pcb-trace-route"
import { getPinsFromPortArrangement } from "lib/utils/schematic/getSizeOfSidesFromPortArrangement"
import { z } from "zod"
import { NormalComponent } from "../../base-components/NormalComponent/NormalComponent"
import { Net } from "../Net"
import { Port } from "../Port/Port"
import { Trace } from "../Trace/Trace"
import { TraceHint } from "../TraceHint"
import type { RoutingPhasePlan } from "./GroupRoutingPhasePlan"
import { Group_doInitialAssignSchematicSheetToConnectedComponents } from "./Group_doInitialAssignSchematicSheetToConnectedComponents"
import { Group_doInitialPcbCalcPlacementResolution } from "./Group_doInitialPcbCalcPlacementResolution"
import { Group_doInitialPcbComponentAnchorAlignment } from "./Group_doInitialPcbComponentAnchorAlignment"
import { Group_doInitialPcbLayoutFlex } from "./Group_doInitialPcbLayoutFlex"
import { Group_doInitialPcbLayoutGrid } from "./Group_doInitialPcbLayoutGrid"
import { Group_doInitialPcbLayoutPack } from "./Group_doInitialPcbLayoutPack/Group_doInitialPcbLayoutPack"
import {
  Group_doInitialSchematicBoxComponentRender,
  getGroupSchematicBoxPinLabels,
} from "./Group_doInitialSchematicBoxComponentRender"
import { Group_doInitialSchematicLayoutFlex } from "./Group_doInitialSchematicLayoutFlex"
import { Group_doInitialSchematicLayoutGrid } from "./Group_doInitialSchematicLayoutGrid"
import { Group_doInitialSchematicLayoutMatchAdapt } from "./Group_doInitialSchematicLayoutMatchAdapt"
import {
  Group_doInitialSchematicSheetRender,
  Group_updateSchematicSheetRender,
} from "./Group_doInitialSchematicSheetRender"
import { Group_doInitialSchematicTraceRender } from "./Group_doInitialSchematicTraceRender/Group_doInitialSchematicTraceRender"
import { Group_doInitialSimulationSpiceEngineRender } from "./Group_doInitialSimulationSpiceEngineRender"
import { Group_doInitialSourceAddConnectivityMapKey } from "./Group_doInitialSourceAddConnectivityMapKey"
import { Group_doInitialStandaloneSubcircuitPcbDesignRuleChecks } from "./Group_doInitialStandaloneSubcircuitPcbDesignRuleChecks"
import { Group_getFanoutPourNetMap } from "./Group_getFanoutPourNetMap"
import { Group_getRoutingPhasePlans } from "./Group_getRoutingPhasePlans"
import {
  cacheLocalAutoroutingPhaseResult,
  getCachedLocalAutoroutingPhaseResult,
  getLocalAutoroutingCacheKey,
} from "./Group_localAutoroutingCache"
import {
  Group_applyDrcTolerancesToSimpleRouteJson,
  Group_filterSimpleRouteJsonForPhase,
  Group_hasPhasedAutorouting,
  connectionIsInRoutingPhase,
} from "./Group_phasedAutoroutingUtils"
import { Group_syncFanoutExitsWithGlobalConnections } from "./Group_syncFanoutExitsWithGlobalConnections"
import type { ISubcircuit } from "./Subcircuit/ISubcircuit"
import {
  addPortIdsToTracesAtJumperPads,
  getJumperPadInfos,
} from "./add-port-ids-to-traces-at-jumper-pads"
import { claimSrjAssignablePcbViasTraversedByRoute } from "./claim-srj-assignable-pcb-vias-traversed-by-route"
import { findFanoutPhaseSeparationConflict } from "./find-fanout-phase-separation-conflict"
import { getAccumulatedPcbTracesWithStageOutputReplacements } from "./get-accumulated-pcb-traces-with-stage-output-replacements"
import { getSourceTraceIdForRoutedTrace } from "./get-source-trace-id-for-routed-trace"
import { getSchematicLayoutChildren } from "./getSchematicLayoutChildren"
import {
  insertAutoplacedJumpers,
  validateAutoplacedJumpers,
} from "./insert-autoplaced-jumpers"
import {
  hasSchematicSections,
  layoutSchematicGroupBySheet,
} from "./layoutSchematicGroupBySheet"
import {
  deleteExistingPcbTracesReplacedBy,
  getExistingPcbTracesForReroute,
  getExistingSimplifiedPcbTracesForReroute,
  getSourceTraceIdsFromRerouteName,
} from "./region-replacement"
import { splitPcbTracesOnJumperSegments } from "./split-pcb-traces-on-jumper-segments"
import { computeCenterFromAnchorPosition } from "./utils/computeCenterFromAnchorPosition"

type PcbTraceId = PcbTrace["pcb_trace_id"]
type AutoroutedPcbTrace = (PcbTrace | SimplifiedPcbTrace) &
  Partial<Pick<PcbTrace, "subcircuit_id" | "route_thickness_mode">> &
  Pick<BusLanesTrace, "coupledSection" | "curvedSegments">

type GroupAutoroutingResult = {
  output_test_points?: ConnectedRoutedTestPoint[]
  output_simple_route_json?: SimpleRouteJson
  output_pcb_traces?: (AutoroutedPcbTrace | PcbVia)[]
  pcb_trace_ids_to_be_replaced?: PcbTraceId[]
  output_jumpers?: Array<{
    jumper_footprint: string
    center: { x: number; y: number }
    orientation: string
    pads: Array<{
      center: { x: number; y: number }
      width: number
      height: number
      layer: string
    }>
  }>
}

const getDistanceToPoint = (
  routePoint: PcbTrace["route"][number],
  targetPoint: { x: number; y: number },
) => {
  const position = getRoutePointPosition(routePoint)
  return Math.hypot(position.x - targetPoint.x, position.y - targetPoint.y)
}

const platformAllowsLegacyAutorouters = (group: Group<z.ZodType>): boolean => {
  const platform = group.root?.platform
  return (
    platform !== undefined &&
    "allowLegacyAutorouters" in platform &&
    platform.allowLegacyAutorouters === true
  )
}

const getDisabledLegacyGroupAutorouterPreset = (
  group: Group<z.ZodType>,
): LegacyAutorouterPreset | null => {
  if (platformAllowsLegacyAutorouters(group)) return null

  const resolvedGroupAutorouter =
    (group._parsedProps as SubcircuitGroupProps).autorouter ??
    group.getInheritedProperty("autorouter")
  return getLegacyAutorouterPreset(resolvedGroupAutorouter)
}

const getDisabledLegacyAutorouterPreset = (
  group: Group<z.ZodType>,
): LegacyAutorouterPreset | null => {
  if (platformAllowsLegacyAutorouters(group)) return null

  const legacyGroupAutorouterPreset =
    getDisabledLegacyGroupAutorouterPreset(group)
  if (legacyGroupAutorouterPreset) return legacyGroupAutorouterPreset

  const routingPhaseAutorouters = (
    group.selectAll("autoroutingphase") as Array<{
      _parsedProps: { autorouter?: AutorouterProp }
    }>
  ).map((autoroutingPhase) => autoroutingPhase._parsedProps.autorouter)

  for (const autorouter of routingPhaseAutorouters) {
    const legacyAutorouterPreset = getLegacyAutorouterPreset(autorouter)
    if (legacyAutorouterPreset) return legacyAutorouterPreset
  }

  return null
}

const ensureRouteStartsAtSourceTraceStart = ({
  db,
  route,
  routeThicknessMode,
  sourceTraceId,
}: {
  db: CircuitJsonUtilObjects
  route: PcbTrace["route"]
  routeThicknessMode?: PcbTrace["route_thickness_mode"]
  sourceTraceId?: string
}) => {
  if (!sourceTraceId || route.length < 2) return route

  const sourceTrace = db.source_trace.get(sourceTraceId)
  const firstSourcePortId = sourceTrace?.connected_source_port_ids[0]
  if (!firstSourcePortId) return route

  const firstPcbPort = db.pcb_port
    .list()
    .find((port) => port.source_port_id === firstSourcePortId)
  if (!firstPcbPort) return route

  const firstPoint = route[0]
  const lastPoint = route[route.length - 1]
  return getDistanceToPoint(lastPoint, firstPcbPort) <
    getDistanceToPoint(firstPoint, firstPcbPort)
    ? reversePcbTraceRoute(route, routeThicknessMode)
    : route
}

export class Group<Props extends z.ZodType<any, any, any> = typeof groupProps>
  extends NormalComponent<Props>
  implements ISubcircuit
{
  pcb_group_id: string | null = null
  schematic_group_id: string | null = null
  subcircuit_id: string | null = null

  _hasStartedAsyncAutorouting = false

  _pcbPlacementDrcErrorCount: number | null = null

  _pcbPlacementDrcCheckError: string | null = null

  _pcbPlacementDrcChecksPending = false

  _standaloneSubcircuitDrcChecksComplete = false

  _standaloneSubcircuitDrcChecksInProgress = false

  _isInflatedFromCircuitJson = false

  _isolatedCircuitJson: AnyCircuitElement[] | null = null

  get _isIsolatedSubcircuit(): boolean {
    return Boolean(this.getInheritedProperty("_subcircuitCachingEnabled"))
  }

  _normalComponentNameMap: Map<string, NormalComponent[]> | null = null

  /**
   * Returns a cached map of component names to NormalComponent instances within this subcircuit.
   * The map is built lazily on first access and cached for subsequent calls.
   */
  getNormalComponentNameMap(): Map<string, NormalComponent[]> {
    if (this._normalComponentNameMap) {
      return this._normalComponentNameMap
    }

    const nameMap = new Map<string, NormalComponent[]>()
    const collectNamedComponents = (component: PrimitiveComponent) => {
      if ((component as NormalComponent)._isNormalComponent && component.name) {
        const componentsWithSameName = nameMap.get(component.name)
        if (componentsWithSameName) {
          componentsWithSameName.push(component as NormalComponent)
        } else {
          nameMap.set(component.name, [component as NormalComponent])
        }
      }
      for (const child of component.children) {
        if (!child.isSubcircuit) collectNamedComponents(child)
      }
    }
    for (const child of this.children) {
      if (!child.isSubcircuit) collectNamedComponents(child)
    }

    this._normalComponentNameMap = nameMap
    return nameMap
  }

  _asyncAutoroutingResult: GroupAutoroutingResult | null = null
  private _acceptedAutoroutingPhaseResult: GroupAutoroutingResult | null = null
  private _renderedAutoroutingResult: GroupAutoroutingResult | null = null
  private _renderedAutoroutingPcbTraceIds: PcbTraceId[] = []

  get config() {
    return {
      zodProps: groupProps as unknown as Props,
      componentName: "Group",
    }
  }

  override initPorts(opts: Parameters<NormalComponent["initPorts"]>[0] = {}) {
    const schPinArrangement = this._getSchematicPortArrangement()
    const hasUnresolvedNamedPins =
      !this._parsedProps.pinLabels &&
      schPinArrangement &&
      getPinsFromPortArrangement(schPinArrangement).some(
        (pin) => typeof pin === "string",
      )

    if (hasUnresolvedNamedPins) return

    super.initPorts(opts)
  }

  _getSchematicPortArrangementFromPortDirections(): SchematicPortArrangement | null {
    if (!this._parsedProps?.showAsSchematicBox) return null

    const sidePins = {
      leftSide: [] as Array<number | string>,
      rightSide: [] as Array<number | string>,
      topSide: [] as Array<number | string>,
      bottomSide: [] as Array<number | string>,
    }

    for (const port of this.children) {
      if (port.componentName !== "Port") continue

      const direction = port._parsedProps.direction
      if (!direction) continue

      const pin =
        port._parsedProps.pinNumber ?? port._parsedProps.name ?? undefined
      if (pin === undefined) continue

      const side =
        direction === "left"
          ? "leftSide"
          : direction === "right"
            ? "rightSide"
            : direction === "up"
              ? "topSide"
              : "bottomSide"

      sidePins[side].push(pin)
    }

    if (
      sidePins.leftSide.length === 0 &&
      sidePins.rightSide.length === 0 &&
      sidePins.topSide.length === 0 &&
      sidePins.bottomSide.length === 0
    ) {
      return null
    }

    const arrangement: SchematicPortArrangement = {}
    if (sidePins.leftSide.length > 0) {
      arrangement.leftSide = {
        pins: sidePins.leftSide,
        direction: "top-to-bottom",
      }
    }
    if (sidePins.rightSide.length > 0) {
      arrangement.rightSide = {
        pins: sidePins.rightSide,
        direction: "top-to-bottom",
      }
    }
    if (sidePins.topSide.length > 0) {
      arrangement.topSide = {
        pins: sidePins.topSide,
        direction: "left-to-right",
      }
    }
    if (sidePins.bottomSide.length > 0) {
      arrangement.bottomSide = {
        pins: sidePins.bottomSide,
        direction: "left-to-right",
      }
    }

    return arrangement
  }

  override _getSchematicPortArrangement(): SchematicPortArrangement | null {
    return (
      super._getSchematicPortArrangement() ??
      this._getSchematicPortArrangementFromPortDirections()
    )
  }

  private _ensureSchematicBoxPortsFromConnections() {
    if (!this._parsedProps?.showAsSchematicBox) return
    if (!this._parsedProps?.connections) return

    for (const [pinName, target] of Object.entries(
      this._parsedProps.connections,
    )) {
      const existingPort = this.children.find(
        (child) =>
          child.componentName === "Port" &&
          (child as Port).isMatchingAnyOf([pinName]),
      )
      if (existingPort) continue

      const pinNumberMatch =
        pinName.match(/^pin(\d+)$/i) ?? pinName.match(/^(\d+)$/)
      const pinNumber = pinNumberMatch ? Number(pinNumberMatch[1]) : undefined

      this.add(
        new Port({
          name: pinName,
          pinNumber,
          connectsTo: target as any,
        }),
      )
    }
  }

  override doInitialInitializePortsFromChildren(): void {
    super.doInitialInitializePortsFromChildren()
    this._ensureSchematicBoxPortsFromConnections()
  }

  override updateInitializePortsFromChildren(): void {
    super.updateInitializePortsFromChildren()
    this._ensureSchematicBoxPortsFromConnections()
  }

  override _getPrimaryPinCount(): number {
    const superPinCount = super._getPrimaryPinCount()
    if (!this._parsedProps?.showAsSchematicBox) return superPinCount

    const directPortPinNumbers = this.children
      .filter((child): child is Port => child.componentName === "Port")
      .map((port) => port._parsedProps.pinNumber)
      .filter((pinNumber): pinNumber is number => pinNumber !== undefined)

    if (directPortPinNumbers.length === 0) return superPinCount
    return Math.max(superPinCount, ...directPortPinNumbers)
  }

  override _getPinLabelsFromPorts(): Record<string, string> {
    if (!this._parsedProps?.showAsSchematicBox) {
      return super._getPinLabelsFromPorts()
    }
    return getGroupSchematicBoxPinLabels(this as any)
  }

  doInitialSourceGroupRender() {
    const { db } = this.root!
    const hasExplicitName =
      typeof (this._parsedProps as { name?: unknown }).name === "string" &&
      (this._parsedProps as { name?: string }).name!.length > 0

    const source_group = db.source_group.insert({
      name: this.name,
      is_subcircuit: this.isSubcircuit,
      was_automatically_named: !hasExplicitName,
    })
    this.source_group_id = source_group.source_group_id
    if (this.isSubcircuit) {
      this.subcircuit_id = `subcircuit_${source_group.source_group_id}` as any
      db.source_group.update(source_group.source_group_id, {
        subcircuit_id: this.subcircuit_id!,
      })
    }
  }

  override doInitialSourceComponentPropertyValidation(): void {
    super.doInitialSourceComponentPropertyValidation()
    warnIfAutorouterTraceClearanceIsSet(this, this._parsedProps.autorouter)
  }

  doInitialSourceRender() {
    const { db } = this.root!

    // Schematic sheets are transparent, so include their nested components.
    for (const child of this.getDescendants()) {
      if (child.getGroup()?.source_group_id !== this.source_group_id) continue
      db.source_component.update(child.source_component_id!, {
        source_group_id: this.source_group_id!,
      })
    }

    if (!this.isSubcircuit) return

    const disabledLegacyAutorouterPreset =
      getDisabledLegacyAutorouterPreset(this)
    if (!disabledLegacyAutorouterPreset) return

    db.source_invalid_component_property_error.insert({
      source_component_id: this.source_component_id ?? "",
      property_name: "autorouter",
      error_type: "source_invalid_component_property_error",
      message: `The "${disabledLegacyAutorouterPreset}" autorouter is deprecated and is not enabled by this platform. Use the default autorouter and introduce <autoroutingphase /> or <fanout /> elements as needed.`,
    })
  }

  doInitialSourceParentAttachment() {
    const { db } = this.root!
    const parentGroup = this.parent?.getGroup?.()
    if (parentGroup?.source_group_id) {
      db.source_group.update(this.source_group_id!, {
        parent_source_group_id: parentGroup.source_group_id,
      })
    }

    if (!this.isSubcircuit) return
    // An assembly-device container is not a subcircuit, so a board under
    // one has no parent subcircuit to attach to and getSubcircuit() would throw.
    if (isAssemblyDeviceContainer(this.parent)) return
    const parent_subcircuit_id = this.parent?.getSubcircuit?.()?.subcircuit_id
    if (!parent_subcircuit_id) return
    db.source_group.update(this.source_group_id!, {
      parent_subcircuit_id,
    })
  }

  doInitialPcbComponentRender() {
    if (this.root?.pcbDisabled) return
    const { db } = this.root!
    const { _parsedProps: props } = this

    const groupProps = props as SubcircuitGroupProps
    const hasOutline = groupProps.outline && groupProps.outline.length > 0

    const numericOutline = hasOutline
      ? groupProps.outline!.map((point) => ({
          x: distance.parse(point.x),
          y: distance.parse(point.y),
        }))
      : undefined
    const ctx = this.props
    const anchorPosition = this._getGlobalPcbPositionBeforeLayout()
    const center = computeCenterFromAnchorPosition(anchorPosition, ctx)

    const pcb_group = db.pcb_group.insert({
      is_subcircuit: this.isSubcircuit,
      subcircuit_id: this.subcircuit_id ?? this.getSubcircuit()?.subcircuit_id!,
      name: this.name,
      anchor_position: anchorPosition,
      center,
      ...(hasOutline ? { outline: numericOutline } : { width: 0, height: 0 }),
      pcb_component_ids: [],
      source_group_id: this.source_group_id!,
      autorouter_configuration: props.autorouter
        ? {
            trace_clearance: props.autorouter.traceClearance,
          }
        : undefined,
      anchor_alignment: props.pcbAnchorAlignment ?? "center",
    })
    this.pcb_group_id = pcb_group.pcb_group_id

    for (const child of this.children) {
      db.pcb_component.update(child.pcb_component_id!, {
        pcb_group_id: pcb_group.pcb_group_id,
      })
    }
  }

  doInitialPcbPrimitiveRender(): void {
    this.calculatePcbGroupBounds()
  }

  calculatePcbGroupBounds(pcbContentBounds?: Box) {
    if (!this.pcb_group_id) return
    if (this.root?.pcbDisabled) return
    const { db } = this.root!
    const props = this._parsedProps as SubcircuitGroupProps

    const hasOutline = props.outline && props.outline.length > 0

    // Check if explicit positioning is provided (pcbX or pcbY)
    const hasExplicitPositioning =
      this._parsedProps.pcbX !== undefined ||
      this._parsedProps.pcbY !== undefined

    // If outline is specified, calculate bounds from outline
    if (hasOutline) {
      const numericOutline = props.outline!.map((point) => ({
        x: distance.parse(point.x),
        y: distance.parse(point.y),
      }))

      const outlineBounds = getBoundsFromPoints(numericOutline)
      if (!outlineBounds) return

      const centerX = (outlineBounds.minX + outlineBounds.maxX) / 2
      const centerY = (outlineBounds.minY + outlineBounds.maxY) / 2

      // Preserve explicit positioning when pcbX/pcbY are set
      // Otherwise use calculated center from outline
      const center = hasExplicitPositioning
        ? (db.pcb_group.get(this.pcb_group_id)?.center ?? {
            x: centerX,
            y: centerY,
          })
        : { x: centerX, y: centerY }

      // For groups with outline, don't set width/height
      db.pcb_group.update(this.pcb_group_id, {
        center,
      })
      return
    }

    let contentBounds = pcbContentBounds
    if (!contentBounds) {
      const bounds = getBoundsOfPcbComponents(this.children)
      contentBounds = {
        center: {
          x: (bounds.minX + bounds.maxX) / 2,
          y: (bounds.minY + bounds.maxY) / 2,
        },
        width: bounds.width,
        height: bounds.height,
      }
    }

    let { width, height } = contentBounds
    let { x: centerX, y: centerY } = contentBounds.center

    if (this.isSubcircuit || this.isRoutingDirective) {
      const { padLeft, padRight, padTop, padBottom } = this._resolvePcbPadding()

      width += padLeft + padRight
      height += padTop + padBottom
      centerX += (padRight - padLeft) / 2
      centerY += (padTop - padBottom) / 2
    }

    const resolvedWidth = Number(props.width ?? width)
    const resolvedHeight = Number(props.height ?? height)
    const existingPcbGroup = db.pcb_group.get(this.pcb_group_id)

    // Fixed dimensions remain centered on the authored group position. An
    // auto-sized subcircuit, routing directive, or packed group follows its
    // actual content bounds.
    const existingCenter = existingPcbGroup?.center ?? {
      x: centerX,
      y: centerY,
    }
    const shouldUsePcbContentCenter =
      this.isSubcircuit ||
      this.isRoutingDirective ||
      pcbContentBounds !== undefined
    let center = hasExplicitPositioning
      ? shouldUsePcbContentCenter
        ? {
            x: props.width === undefined ? centerX : existingCenter.x,
            y: props.height === undefined ? centerY : existingCenter.y,
          }
        : existingCenter
      : { x: centerX, y: centerY }

    if (hasExplicitPositioning && props.pcbAnchorAlignment) {
      const anchorPosition = this._getGlobalPcbPositionBeforeLayout()
      const anchorAlignedCenter = computeCenterFromAnchorPosition(
        anchorPosition,
        {
          ...this.props,
          width: resolvedWidth,
          height: resolvedHeight,
        },
      )

      if (
        Math.abs(anchorAlignedCenter.x - center.x) > 1e-6 ||
        Math.abs(anchorAlignedCenter.y - center.y) > 1e-6
      ) {
        this._repositionOnPcb(anchorAlignedCenter)
      }

      center = anchorAlignedCenter
    }

    db.pcb_group.update(this.pcb_group_id, {
      width: resolvedWidth,
      height: resolvedHeight,
      center,
    })
  }

  updatePcbPrimitiveRender(): void {
    this.calculatePcbGroupBounds()
  }

  unnamedElementCounter: Record<string, number> = {}
  getNextAvailableName(elm: PrimitiveComponent): string {
    this.unnamedElementCounter[elm.lowercaseComponentName] ??= 1
    return `unnamed_${elm.lowercaseComponentName}${this.unnamedElementCounter[elm.lowercaseComponentName]++}`
  }

  _resolvePcbPadding(): {
    padLeft: number
    padRight: number
    padTop: number
    padBottom: number
  } {
    const props = this._parsedProps as SubcircuitGroupProps
    const layout = props.pcbLayout

    // Helper function to get a padding value from layout or props
    const getPaddingValue = (key: string): number | undefined => {
      const layoutValue = layout?.[key as keyof typeof layout] as
        | number
        | undefined
      const propsValue = props[key as keyof typeof props] as number | undefined

      if (typeof layoutValue === "number") return layoutValue
      if (typeof propsValue === "number") return propsValue
      return undefined
    }

    const generalPadding = getPaddingValue("padding") ?? 0
    const paddingX = getPaddingValue("paddingX")
    const paddingY = getPaddingValue("paddingY")

    const padLeft = getPaddingValue("paddingLeft") ?? paddingX ?? generalPadding
    const padRight =
      getPaddingValue("paddingRight") ?? paddingX ?? generalPadding
    const padTop = getPaddingValue("paddingTop") ?? paddingY ?? generalPadding
    const padBottom =
      getPaddingValue("paddingBottom") ?? paddingY ?? generalPadding

    return { padLeft, padRight, padTop, padBottom }
  }

  doInitialCreateTraceHintsFromProps(): void {
    const { _parsedProps: props } = this
    const { db } = this.root!

    const groupProps = props as SubcircuitGroupProps

    if (!this.isSubcircuit) return

    const manualTraceHints = groupProps.manualEdits?.manual_trace_hints

    if (!manualTraceHints) return

    for (const manualTraceHint of manualTraceHints) {
      this.add(
        new TraceHint({
          for: manualTraceHint.pcb_port_selector,
          offsets: manualTraceHint.offsets,
        }),
      )
    }
  }

  doInitialSourceAddConnectivityMapKey(): void {
    Group_doInitialSourceAddConnectivityMapKey(this)
    Group_doInitialAssignSchematicSheetToConnectedComponents(this)
  }

  _areChildSubcircuitsRouted(): boolean {
    const subcircuitChildren = this._findDirectChildSubcircuits()
    for (const subcircuitChild of subcircuitChildren) {
      // Skip children that will never produce an autorouting result:
      // - inflated subcircuits are already fully routed from circuitJson
      // - subcircuits with no traces to route never start autorouting
      if (subcircuitChild._isInflatedFromCircuitJson) continue
      if (!subcircuitChild._hasTracesToRoute()) continue
      if (
        subcircuitChild._shouldRouteAsync() &&
        !subcircuitChild._asyncAutoroutingResult
      ) {
        return false
      }
    }
    return true
  }

  /**
   * Find subcircuit groups that are direct children of this subcircuit in
   * the component tree. Unlike selectAll("group"), this walks the children
   * array directly because the css-select adapter used by selectAll
   * intentionally skips subcircuit boundaries.
   */
  _findDirectChildSubcircuits(): Group[] {
    const result: Group[] = []
    const visit = (children: typeof this.children) => {
      for (const child of children) {
        if ((child as Group).isSubcircuit && child !== this) {
          result.push(child as Group)
        } else {
          visit(child.children)
        }
      }
    }
    visit(this.children)
    return result
  }

  _shouldRouteAsync(): boolean {
    if (this._isLegacyAutorouterDisabled()) return false
    const autorouter = this._getAutorouterConfig()
    if (autorouter.groupMode === "sequential-trace") return false
    // Local subcircuit mode should use async routing with the CapacityMeshAutorouter
    if (autorouter.local && autorouter.groupMode === "subcircuit") return true
    // Remote autorouting always uses async
    if (!autorouter.local) return true
    return false
  }

  _getRoutingPhasePlans(): RoutingPhasePlan[] {
    const plans = Group_getRoutingPhasePlans(this)
    const testPointPhases = plans.filter((plan) => plan.testPointOptions)
    if (
      testPointPhases.length > 1 ||
      (testPointPhases.length === 1 && plans.at(-1) !== testPointPhases[0])
    ) {
      throw new Error(
        "Use a single final autorouting phase for PCB test points",
      )
    }
    return plans
  }

  _hasTracesToRoute(): boolean {
    const debug = Debug("tscircuit:core:_hasTracesToRoute")
    const routingPhasePlans = this._getRoutingPhasePlans()
    let traceCount = 0
    let hasReroutePhaseWithExistingTraceInput = false
    for (const routingPhasePlan of routingPhasePlans) {
      traceCount += routingPhasePlan.traces.length
      const phaseAutorouterConfig = routingPhasePlan.autorouter
        ? getPresetAutoroutingConfig(
            routingPhasePlan.autorouter,
            this.root?.platform,
          )
        : undefined
      hasReroutePhaseWithExistingTraceInput ||= Boolean(
        routingPhasePlan.reroute &&
          (routingPhasePlan.region ||
            phaseAutorouterConfig?.preset === "simplify"),
      )
    }
    debug(`[${this.getString()}] has ${traceCount} traces to route`)
    if (traceCount > 0) return true

    if (hasReroutePhaseWithExistingTraceInput) {
      const existingTraceCount = getExistingPcbTracesForReroute(this).length
      debug(
        `[${this.getString()}] has ${existingTraceCount} existing pcb traces available for reroute`,
      )
      return existingTraceCount > 0
    }

    return false
  }

  async _runEffectMakeHttpAutoroutingRequest() {
    const { db } = this.root!
    const debug = Debug("tscircuit:core:_runEffectMakeHttpAutoroutingRequest")
    const props = this._parsedProps as SubcircuitGroupProps

    const autorouterConfig = this._getAutorouterConfig()

    // Remote autorouting
    const serverUrl = autorouterConfig.serverUrl!
    const serverMode = autorouterConfig.serverMode!

    const fetchWithDebug = (url: string, options: RequestInit) => {
      debug("fetching", url)
      if (options.headers) {
        // @ts-ignore
        options.headers["Tscircuit-Core-Version"] = this.root?.getCoreVersion()!
      }
      return fetch(url, options)
    }

    // Only include source and pcb elements
    const pcbAndSourceCircuitJson = this.root!.db.toArray().filter(
      (element) => {
        return (
          element.type.startsWith("source_") || element.type.startsWith("pcb_")
        )
      },
    )

    // Copper pours render after routing, so raw Circuit JSON cannot carry
    // unbroken-plane intent yet. Build SRJ from the live component tree so
    // remote requests with plane reservations can carry that intent.
    const preferredTraceWidth =
      props.defaultTraceWidth ?? props.nominalTraceWidth
    const { simpleRouteJson, connMap: desiredConnMap } =
      getSimpleRouteJsonFromCircuitJson({
        pcb_panel_id: getOwningPanel(this)?.pcb_panel_id ?? undefined,
        db,
        allowViaInPad: autorouterConfig.allowViaInPad,
        minTraceWidth: Number(props.minTraceWidth ?? 0.15),
        nominalTraceWidth:
          preferredTraceWidth != null ? Number(preferredTraceWidth) : undefined,
        subcircuit_id: this.subcircuit_id,
        subcircuitComponent: this,
      })
    const unbrokenPlaneRouteJson = simpleRouteJson.obstacles.some(
      (obstacle) => obstacle.isCopperPour,
    )
      ? simpleRouteJson
      : undefined

    if (serverMode === "solve-endpoint") {
      const simplifiedInput =
        this.props.autorouter?.inputFormat === "simplified"
      const { autorouting_result } = await fetchWithDebug(
        `${serverUrl}/autorouting/solve`,
        {
          method: "POST",
          body: JSON.stringify({
            input_circuit_json: simplifiedInput
              ? undefined
              : pcbAndSourceCircuitJson,
            input_simple_route_json: simplifiedInput
              ? simpleRouteJson
              : unbrokenPlaneRouteJson,
            subcircuit_id: this.subcircuit_id!,
          }),
          headers: {
            "Content-Type": "application/json",
          },
        },
      ).then((r) => r.json())
      validateAutoplacedJumpers({
        db,
        desiredConnMap,
        output_jumpers: autorouting_result.output_jumpers ?? [],
      })
      this._asyncAutoroutingResult = autorouting_result
      this._markDirty("PcbTraceRender")
      return
    }

    const { autorouting_job } = await fetchWithDebug(
      `${serverUrl}/autorouting/jobs/create`,
      {
        method: "POST",
        body: JSON.stringify({
          input_circuit_json: pcbAndSourceCircuitJson,
          input_simple_route_json: unbrokenPlaneRouteJson,
          provider: "freerouting",
          autostart: true,
          display_name: this.root?.name,
          subcircuit_id: this.subcircuit_id,
          server_cache_enabled: autorouterConfig.serverCacheEnabled,
        }),
        headers: {
          "Content-Type": "application/json",
        },
      },
    ).then((r) => r.json())

    // Poll until job is complete
    while (true) {
      const { autorouting_job: job } = (await fetchWithDebug(
        `${serverUrl}/autorouting/jobs/get`,
        {
          method: "POST",
          body: JSON.stringify({
            autorouting_job_id: autorouting_job.autorouting_job_id,
          }),
          headers: { "Content-Type": "application/json" },
        },
      ).then((r) => r.json())) as {
        autorouting_job: {
          autorouting_job_id: string
          is_running: boolean
          is_started: boolean
          is_finished: boolean
          has_error: boolean
          error: { message: string } | null
          autorouting_provider: "freerouting" | "tscircuit"
          created_at: string
          started_at?: string
          finished_at?: string
        }
      }
      if (job.is_finished) {
        const { autorouting_job_output } = await fetchWithDebug(
          `${serverUrl}/autorouting/jobs/get_output`,
          {
            method: "POST",
            body: JSON.stringify({
              autorouting_job_id: autorouting_job.autorouting_job_id,
            }),
            headers: { "Content-Type": "application/json" },
          },
        ).then((r) => r.json())

        this._asyncAutoroutingResult = {
          output_pcb_traces: autorouting_job_output.output_pcb_traces,
        }
        this._markDirty("PcbTraceRender")
        break
      }

      if (job.has_error) {
        const err = new AutorouterError(
          `Autorouting job failed: ${JSON.stringify(job.error)}`,
        )
        db.pcb_autorouting_error.insert({
          pcb_error_id: autorouting_job.autorouting_job_id,
          error_type: "pcb_autorouting_error",
          message: err.message,
        })
        throw err
      }

      // Wait before polling again
      await new Promise((resolve) => setTimeout(resolve, 100))
    }
  }

  /**
   * Run local autorouting using the CapacityMeshAutorouter
   */
  async _runLocalAutorouting() {
    const { db } = this.root!
    const props = this._parsedProps as SubcircuitGroupProps
    const debug = Debug("tscircuit:core:_runLocalAutorouting")
    debug(`[${this.getString()}] starting local autorouting`)
    const autorouterConfig = this._getAutorouterConfig()
    const isLaserPrefabPreset = this._isLaserPrefabAutorouter(autorouterConfig)
    const isAutoJumperPreset = this._isAutoJumperAutorouter(autorouterConfig)
    const isSingleLayerBoard = this._getSubcircuitLayerCount() === 1

    const minTraceWidth = Number(props.minTraceWidth ?? 0.15)
    const nominalTraceWidth = Number(
      props.defaultTraceWidth ?? props.nominalTraceWidth ?? minTraceWidth,
    )

    const routingPhasePlans = this._getRoutingPhasePlans()
    const hasPhasedAutorouting =
      this.getInheritedProperty("routeRemaining") === false ||
      Group_hasPhasedAutorouting(routingPhasePlans)
    const shouldEmitRoutingPhaseDebugObjects = routingPhasePlans.length > 1
    const routingPhaseDebugLabels = new Map<RoutingPhasePlan, string>()
    if (shouldEmitRoutingPhaseDebugObjects) {
      for (const debugObject of db.pcb_debug_object.list()) {
        if (
          debugObject.subcircuit_id === this.subcircuit_id &&
          (debugObject.label?.startsWith("Autorouting phase: ") ||
            debugObject.label?.startsWith("autorouting phase "))
        ) {
          db.pcb_debug_object.delete(debugObject.pcb_debug_object_id)
        }
      }
    }
    const emitRoutingPhaseDebugObject = (
      routingPhasePlan: RoutingPhasePlan,
      bounds: SimpleRouteBounds,
    ) => {
      if (!shouldEmitRoutingPhaseDebugObjects) return
      const phaseLabel = routingPhaseDebugLabels.get(routingPhasePlan)!
      const phaseName = routingPhasePlan.phaseName?.trim()
      db.pcb_debug_object.insert({
        shape: "rect",
        center: {
          x: (bounds.minX + bounds.maxX) / 2,
          y: (bounds.minY + bounds.maxY) / 2,
        },
        size: {
          width: bounds.maxX - bounds.minX,
          height: bounds.maxY - bounds.minY,
        },
        label: `autorouting phase ${phaseLabel}${phaseName ? ` ${phaseName}` : ""}`,
        subcircuit_id: this.subcircuit_id ?? undefined,
      })
    }
    const routingStages = routingPhasePlans.flatMap((routingPhasePlan) => {
      const resolvedPhaseAutorouterConfig: NormalizedAutorouterConfig =
        routingPhasePlan.autorouter
          ? getPresetAutoroutingConfig(
              routingPhasePlan.autorouter,
              this.root?.platform,
            )
          : autorouterConfig
      const preset = resolvedPhaseAutorouterConfig.preset
      const implicitPhaseLabel = routingPhasePlan.testPointOptions
        ? "test points"
        : routingPhasePlan.reroute
          ? preset === "simplify"
            ? "simplify"
            : "reroute"
          : routingPhasePlan.fanoutRegionPcbGroupId
            ? routingPhasePlan.autorouter === "default" &&
              !routingPhasePlan.getPrecomputedRoutingResult
              ? "breakout"
              : "fanout"
            : preset && preset !== "default"
              ? preset.replaceAll("_", " ")
              : "default"
      routingPhaseDebugLabels.set(
        routingPhasePlan,
        routingPhasePlan.routingPhaseIndex?.toString() ?? implicitPhaseLabel,
      )
      const phaseAutorouterConfig = routingPhasePlan.getPrecomputedRoutingResult
        ? {
            ...resolvedPhaseAutorouterConfig,
            allowViaInPad:
              (typeof routingPhasePlan.autorouter === "object"
                ? routingPhasePlan.autorouter.allowViaInPad
                : undefined) ?? autorouterConfig.allowViaInPad,
          }
        : resolvedPhaseAutorouterConfig
      const stages = getLocalAutoroutingStages(
        routingPhasePlan.testPointOptions
          ? { local: true, groupMode: "subcircuit", preset: "default" }
          : routingPhasePlan.algorithmFn
            ? {
                ...phaseAutorouterConfig,
                // The phase callback overrides inherited or preset callbacks.
                algorithmFn: routingPhasePlan.algorithmFn,
              }
            : phaseAutorouterConfig,
        this.root?.platform,
      )
      return stages.map((stage, phaseStageIndex) => ({
        ...stage,
        routingPhasePlan,
        phaseStageIndex,
        phaseStageCount: stages.length,
      }))
    })
    // Distinguish multiple implicit fanout/breakout regions without inventing
    // user phase indices. A single implicit phase needs only its purpose.
    const implicitPhaseLabelCounts = new Map<string, number>()
    for (const plan of routingPhasePlans) {
      if (plan.routingPhaseIndex !== null) continue
      const label = routingPhaseDebugLabels.get(plan)!
      implicitPhaseLabelCounts.set(
        label,
        (implicitPhaseLabelCounts.get(label) ?? 0) + 1,
      )
    }
    const implicitPhaseLabelOrdinals = new Map<string, number>()
    for (const plan of routingPhasePlans) {
      if (plan.routingPhaseIndex !== null) continue
      const label = routingPhaseDebugLabels.get(plan)!
      if (implicitPhaseLabelCounts.get(label)! <= 1) continue
      const ordinal = (implicitPhaseLabelOrdinals.get(label) ?? 0) + 1
      implicitPhaseLabelOrdinals.set(label, ordinal)
      routingPhaseDebugLabels.set(plan, `${label} ${ordinal}`)
    }
    const hasFanoutStage = routingStages.some(({ autorouterConfig }) =>
      ["fanout", "single_layer_fanout", "dogbone"].includes(
        autorouterConfig.preset ?? "",
      ),
    )
    const fanoutPourNetMap = hasFanoutStage
      ? Group_getFanoutPourNetMap(this, routingPhasePlans)
      : undefined
    // Every phase in this run must preserve the same declared source connectivity.
    const { simpleRouteJson, connMap: desiredConnMap } =
      getSimpleRouteJsonFromCircuitJson({
        pcb_panel_id: getOwningPanel(this)?.pcb_panel_id ?? undefined,
        db,
        minTraceWidth,
        nominalTraceWidth,
        subcircuit_id: this.subcircuit_id,
        subcircuitComponent: this,
        fanoutPourNetMap,
      })
    if (hasFanoutStage) {
      coordinatePlaneAccess({
        stages: routingStages,
        input: simpleRouteJson,
        getElements: () => db.toArray(),
      })
    }
    let baseSimpleRouteJson = simpleRouteJson

    const emitFanoutBoundsConflictWarning = (
      routingPhasePlan: RoutingPhasePlan,
    ) => {
      const fanoutRegionPcbGroupId = routingPhasePlan.fanoutRegionPcbGroupId
      if (!fanoutRegionPcbGroupId) return
      const pcbGroup = db.pcb_group.get(fanoutRegionPcbGroupId)
      const sourceComponentId = db.pcb_component
        .list()
        .find(
          (component) => component.pcb_group_id === fanoutRegionPcbGroupId,
        )?.source_component_id
      if (!sourceComponentId) return
      const message = `${pcbGroup?.name ?? "Breakout"} defines conflicting fanout bounds with explicit breakout geometry and fanoutBoundaryPadding. Explicit breakout geometry takes precedence, so fanoutBoundaryPadding is ignored.`
      const warningAlreadyExists = db.source_property_ignored_warning
        .list()
        .some(
          (warning) =>
            warning.source_component_id === sourceComponentId &&
            warning.property_name === "fanoutBoundaryPadding" &&
            warning.message === message,
        )
      if (warningAlreadyExists) return
      db.source_property_ignored_warning.insert({
        source_component_id: sourceComponentId,
        property_name: "fanoutBoundaryPadding",
        message,
        error_type: "source_property_ignored_warning",
        subcircuit_id: pcbGroup?.subcircuit_id,
      })
    }

    const fanoutConfigByPhasePlan = new Map<
      RoutingPhasePlan,
      NormalizedAutorouterConfig
    >()
    for (const routingStage of routingStages) {
      const fanoutMode = routingStage.autorouterConfig.preset
      if (
        (fanoutMode === "fanout" || fanoutMode === "single_layer_fanout") &&
        !fanoutConfigByPhasePlan.has(routingStage.routingPhasePlan)
      ) {
        fanoutConfigByPhasePlan.set(
          routingStage.routingPhasePlan,
          routingStage.autorouterConfig,
        )
      }
    }

    const fanoutPhaseRegions = []
    for (const [
      routingPhasePlan,
      phaseAutorouterConfig,
    ] of fanoutConfigByPhasePlan) {
      const fanoutRegionPcbGroupId = routingPhasePlan.fanoutRegionPcbGroupId
      if (!fanoutRegionPcbGroupId) continue
      let phaseSimpleRouteJson = Group_filterSimpleRouteJsonForPhase(
        baseSimpleRouteJson,
        routingPhasePlan,
      )
      if (phaseSimpleRouteJson.connections.length === 0) continue
      phaseSimpleRouteJson = Group_applyDrcTolerancesToSimpleRouteJson(
        phaseSimpleRouteJson,
        routingPhasePlan.drcTolerances,
      )
      const breakoutPoints = db.pcb_breakout_point
        .list()
        .filter((point) => point.pcb_group_id === fanoutRegionPcbGroupId)
        .map((point) => ({ x: point.x, y: point.y }))
      const fanoutMode = phaseAutorouterConfig.preset as
        | "fanout"
        | "single_layer_fanout"
      const fanoutBounds = FanoutAutorouter.resolveFanoutBounds(
        phaseSimpleRouteJson,
        {
          mode: fanoutMode,
          busFanoutDirections: routingPhasePlan.busFanoutDirections,
          fanoutBounds: routingPhasePlan.fanoutBounds,
          fanoutBoundaryPadding: routingPhasePlan.fanoutBoundaryPadding,
          fanoutRoutingLayers: routingPhasePlan.fanoutRoutingLayers,
          allowBlindAndBuriedVias: phaseSimpleRouteJson.allowBlindAndBuriedVias,
          breakoutPoints,
          onFanoutBoundsConflict: () =>
            emitFanoutBoundsConflictWarning(routingPhasePlan),
        },
      )
      routingPhasePlan.fanoutBounds = fanoutBounds
      if (!fanoutBounds) continue

      const pcbGroup = db.pcb_group.get(fanoutRegionPcbGroupId)

      const maximumTraceWidth = Math.max(
        phaseSimpleRouteJson.minTraceWidth,
        ...phaseSimpleRouteJson.connections.map(
          (connection) =>
            connection.nominalTraceWidth ??
            connection.width ??
            phaseSimpleRouteJson.minTraceWidth,
        ),
      )
      const viaPadDiameter =
        phaseSimpleRouteJson.minViaPadDiameter ??
        phaseSimpleRouteJson.min_via_pad_diameter ??
        phaseSimpleRouteJson.minViaDiameter
      const traceToPadClearance =
        phaseSimpleRouteJson.minTraceToPadEdgeClearance ??
        phaseSimpleRouteJson.defaultObstacleMargin ??
        maximumTraceWidth
      fanoutPhaseRegions.push({
        regionId: fanoutRegionPcbGroupId,
        name:
          pcbGroup?.name ??
          routingPhasePlan.phaseName ??
          fanoutRegionPcbGroupId,
        bounds: fanoutBounds,
        boundaryKeepaway:
          getFanoutBoundaryPointSpacing({
            traceWidth: maximumTraceWidth,
            traceToPadClearance,
            viaPadDiameter,
          }) / 2,
      })
    }

    const fanoutSeparationConflict =
      findFanoutPhaseSeparationConflict(fanoutPhaseRegions)
    if (fanoutSeparationConflict) {
      const { firstRegion, secondRegion, availableGap, requiredGap } =
        fanoutSeparationConflict
      const separationDescription =
        availableGap < 0
          ? `overlap by ${Math.abs(availableGap).toFixed(3)}mm`
          : `are only ${availableGap.toFixed(3)}mm apart`
      const message = `Fanout regions "${firstRegion.name}" and "${secondRegion.name}" ${separationDescription}, but at least ${requiredGap.toFixed(3)}mm of separation is required for a via-safe routing channel. Move the components farther apart or reduce their facing fanout padding.`
      db.pcb_autorouting_error.insert({
        pcb_error_id: `pcb_autorouter_error_subcircuit_${this.subcircuit_id}`,
        error_type: "pcb_autorouting_error",
        message,
      })
      this.root?.emit("autorouting:error", {
        subcircuit_id: this.subcircuit_id,
        componentDisplayName: this.getString(),
        error: { message },
        simpleRouteJson: baseSimpleRouteJson,
      })
      throw new Error(message)
    }

    for (const { regionId, bounds } of fanoutPhaseRegions) {
      db.pcb_group.update(regionId, {
        center: {
          x: (bounds.minX + bounds.maxX) / 2,
          y: (bounds.minY + bounds.maxY) / 2,
        },
        width: bounds.maxX - bounds.minX,
        height: bounds.maxY - bounds.minY,
      })
    }

    const outputTestPoints: ConnectedRoutedTestPoint[] = []
    let routingError: Error | undefined
    const outputTraces: SimplifiedPcbTrace[] = []
    const outputJumpers: Array<{
      jumper_footprint: string
      center: { x: number; y: number }
      orientation: string
      pads: Array<{
        center: { x: number; y: number }
        width: number
        height: number
        layer: string
      }>
    }> = []
    const pcbTraceIdsToDelete = new Set<string>()
    const existingRerouteSeedTraces =
      getExistingSimplifiedPcbTracesForReroute(this)

    const traceMatchesRoutingPhase = (
      trace: SimplifiedPcbTrace,
      routingPhasePlan: RoutingPhasePlan,
    ): boolean => {
      const connectionName = trace.connection_name ?? trace.pcb_trace_id
      const sourceTraceIds = new Set([
        connectionName,
        trace.pcb_trace_id,
        ...getSourceTraceIdsFromRerouteName(connectionName),
        ...getSourceTraceIdsFromRerouteName(trace.pcb_trace_id),
      ])

      return baseSimpleRouteJson.connections.some((connection) => {
        if (!connectionIsInRoutingPhase(connection, routingPhasePlan)) {
          return false
        }
        return (
          sourceTraceIds.has(connection.name) ||
          (connection.source_trace_id
            ? sourceTraceIds.has(connection.source_trace_id)
            : false) ||
          (connection.rootConnectionName
            ? sourceTraceIds.has(connection.rootConnectionName)
            : false) ||
          connection.mergedConnectionNames?.some((name) =>
            sourceTraceIds.has(name),
          )
        )
      })
    }

    // Manual paths are already rendered in board-world coordinates. Protect
    // their copper just like precomputed phase paths, including child traces
    // whose PCB ids may have changed when their subcircuit finished routing.
    // Imported Circuit JSON synthesizes pcbPath props for existing routes;
    // those are not hand-authored paths and must remain available for rerouting.
    const manualSourceTraceIds = new Set(
      this.getDescendants()
        .filter(
          (child): child is Trace =>
            child instanceof Trace &&
            !child.getSubcircuit()._isInflatedFromCircuitJson &&
            Boolean(child._parsedProps.pcbPath?.length),
        )
        .map((trace) => trace.source_trace_id),
    )
    const manualPcbTraceIds = new Set(
      db.pcb_trace
        .list()
        .filter(
          (trace) =>
            trace.source_trace_id &&
            manualSourceTraceIds.has(trace.source_trace_id),
        )
        .map((trace) => trace.pcb_trace_id),
    )
    const fixedTraceIds = new Set(manualPcbTraceIds)
    const completedPhaseTraceIds = new Set<SimplifiedPcbTrace["pcb_trace_id"]>()
    let previousStageOutputSimpleRouteJson: SimpleRouteJson | undefined
    const skippedRemainingPhases = new Set<RoutingPhasePlan>()

    for (const [
      routingStageIndex,
      {
        routingPhasePlan,
        autorouterConfig: phaseAutorouterConfig,
        strategy: localAutorouterStrategy,
        usesPreviousStageOutput,
        phaseStageIndex,
        phaseStageCount,
      },
    ] of routingStages.entries()) {
      if (skippedRemainingPhases.has(routingPhasePlan)) continue
      if (!usesPreviousStageOutput) {
        previousStageOutputSimpleRouteJson = undefined
        // Phase locks are input-local. Explicit rerouting must still receive
        // native copper as a movable seed; authored and preserved paths stay fixed.
        for (const [traceIndex, trace] of outputTraces.entries()) {
          if (
            completedPhaseTraceIds.has(trace.pcb_trace_id) &&
            !fixedTraceIds.has(trace.pcb_trace_id) &&
            trace.isFixed === true
          ) {
            outputTraces[traceIndex] = { ...trace, isFixed: false }
          }
        }
      }
      if (
        usesPreviousStageOutput &&
        previousStageOutputSimpleRouteJson === undefined
      ) {
        throw new Error(
          "Autorouting follow-up stage is missing the preceding stage output",
        )
      }
      let simpleRouteJson =
        previousStageOutputSimpleRouteJson ?? baseSimpleRouteJson
      const isTestPointPhase = Boolean(routingPhasePlan.testPointOptions)
      const isTraceSimplificationPhase = Boolean(
        routingPhasePlan.reroute && phaseAutorouterConfig.preset === "simplify",
      )
      const preservesExistingTraceInput =
        isTraceSimplificationPhase || isTestPointPhase
      const isRegionReroutePhase = Boolean(
        routingPhasePlan.reroute &&
          routingPhasePlan.region &&
          !preservesExistingTraceInput,
      )
      const isConnectionReroutePhase = Boolean(
        routingPhasePlan.reroute &&
          !preservesExistingTraceInput &&
          !routingPhasePlan.region &&
          routingPhasePlan.traces.length > 0,
      )
      const isReroutePhase =
        isRegionReroutePhase ||
        isConnectionReroutePhase ||
        preservesExistingTraceInput
      const rerouteOriginalSrj = isRegionReroutePhase
        ? {
            ...baseSimpleRouteJson,
            traces: [...existingRerouteSeedTraces, ...outputTraces],
          }
        : null

      if (!usesPreviousStageOutput && preservesExistingTraceInput) {
        const phaseInput = Group_filterSimpleRouteJsonForPhase(
          baseSimpleRouteJson,
          routingPhasePlan,
        )
        simpleRouteJson = {
          ...phaseInput,
          traces: getAccumulatedPcbTracesWithStageOutputReplacements({
            accumulatedPcbTraces: existingRerouteSeedTraces,
            stageOutputPcbTraces: outputTraces,
          }),
        }
      } else if (
        !usesPreviousStageOutput &&
        isRegionReroutePhase &&
        rerouteOriginalSrj
      ) {
        simpleRouteJson = getRerouteSimpleRouteJson(
          rerouteOriginalSrj as AutorouterSimpleRouteJson,
          {
            shape: "rect",
            ...routingPhasePlan.region,
          } as RerouteRectRegion,
        ) as SimpleRouteJson
      } else if (!usesPreviousStageOutput && isConnectionReroutePhase) {
        const phaseInput = Group_filterSimpleRouteJsonForPhase(
          baseSimpleRouteJson,
          routingPhasePlan,
        )
        // Preserve routed geometry as SRJ traces for hypergraph preloading.
        simpleRouteJson = {
          ...phaseInput,
          traces: [
            ...(phaseInput.traces ?? []),
            ...outputTraces.filter(
              (trace) => !traceMatchesRoutingPhase(trace, routingPhasePlan),
            ),
          ],
        }
      } else if (!usesPreviousStageOutput && hasPhasedAutorouting) {
        const phaseInput = Group_filterSimpleRouteJsonForPhase(
          baseSimpleRouteJson,
          routingPhasePlan,
        )
        const activeCustomBreakoutRoutingGroupId =
          routingPhasePlan.routingPcbGroupId
        if (activeCustomBreakoutRoutingGroupId) {
          const activeGroupSimpleRouteJson = getSimpleRouteJsonFromCircuitJson({
            pcb_panel_id: getOwningPanel(this)?.pcb_panel_id ?? undefined,
            db,
            minTraceWidth,
            nominalTraceWidth,
            subcircuit_id: this.subcircuit_id,
            subcircuitComponent: this,
            routingPcbGroupId: activeCustomBreakoutRoutingGroupId,
            fanoutPourNetMap,
          }).simpleRouteJson
          const activeGroupCopperPourObstacles =
            activeGroupSimpleRouteJson.obstacles.filter(
              (obstacle) => obstacle.isCopperPour,
            )
          const nonCopperPourObstacles = phaseInput.obstacles.filter(
            (obstacle) => !obstacle.isCopperPour,
          )
          phaseInput.obstacles = nonCopperPourObstacles.concat(
            activeGroupCopperPourObstacles,
          )
        }
        // Preserve every fixed obstacle and prior routed trace. Only outline-less
        // copper pours need phase-local group bounds.
        simpleRouteJson = withRoutedPathTerminals(
          {
            ...phaseInput,
            traces: getAccumulatedPcbTracesWithStageOutputReplacements({
              accumulatedPcbTraces: phaseInput.traces ?? [],
              stageOutputPcbTraces: outputTraces,
            }),
          },
          baseSimpleRouteJson.connections,
        )
      }
      // Keep completed phases and manual paths immutable without losing
      // their trace topology in subsequent routing phases.
      if (!isTestPointPhase) {
        const fixedTraceIdsForPhase = isReroutePhase
          ? fixedTraceIds
          : new Set([...fixedTraceIds, ...completedPhaseTraceIds])
        simpleRouteJson = withFixedTraces(
          simpleRouteJson,
          fixedTraceIdsForPhase,
        )
      }
      simpleRouteJson = Group_applyDrcTolerancesToSimpleRouteJson(
        simpleRouteJson,
        routingPhasePlan.drcTolerances,
      )
      simpleRouteJson.allowViaInPad =
        phaseAutorouterConfig.allowViaInPad ?? simpleRouteJson.allowViaInPad

      const getPrecomputedRoutingResult = usesPreviousStageOutput
        ? undefined
        : routingPhasePlan.getPrecomputedRoutingResult

      const preflightRoutingCheckPolicy =
        this.getInheritedProperty("preflightRoutingCheckPolicy") ?? "basic"
      if (
        routingPhasePlan.isImplicitRemainingPhase &&
        phaseStageIndex === 0 &&
        this.getInheritedProperty("routeRemaining") === undefined &&
        (preflightRoutingCheckPolicy === "basic" ||
          preflightRoutingCheckPolicy === "conservative") &&
        simpleRouteJson.connections.length > 50
      ) {
        skippedRemainingPhases.add(routingPhasePlan)
        db.pcb_autorouting_error.insert({
          pcb_error_id: `pcb_autorouting_error_remaining_routes_${this.subcircuit_id}`,
          subcircuit_id: this.subcircuit_id ?? undefined,
          error_type: "pcb_autorouting_error",
          message: `Remaining routes left unrouted (over 50 traces remaining and preflightRoutingCheckPolicy="${preflightRoutingCheckPolicy}"). Set <board routeRemaining={true} /> or create <autoroutingphase /> elements for specific connections in the order you'd like to route them. The autorouter may hang unless you create autorouting phases incrementally. Route buses first with <autoroutingphase autorouter="bus_lanes" />: https://docs.tscircuit.com/guides/tscircuit-essentials/routing-buses`,
        })
        continue
      }

      const simplificationHasNoTraceInput = Boolean(
        isTraceSimplificationPhase && simpleRouteJson.traces?.length === 0,
      )
      if (
        (hasPhasedAutorouting || isReroutePhase || usesPreviousStageOutput) &&
        ((simpleRouteJson.connections.length === 0 &&
          !preservesExistingTraceInput &&
          !getPrecomputedRoutingResult) ||
          simplificationHasNoTraceInput)
      ) {
        if (phaseStageIndex === 0) {
          emitRoutingPhaseDebugObject(routingPhasePlan, simpleRouteJson.bounds)
        }
        // Keep an empty multi-stage phase as an empty no-op for its follow-up
        // stages. Otherwise the next stage incorrectly reports that the
        // preceding stage output is missing even though there was no routing
        // work to perform.
        previousStageOutputSimpleRouteJson = simpleRouteJson
        continue
      }

      // Enable jumpers for auto_jumper preset
      const phaseIsAutoJumperPreset =
        routingPhasePlan.autorouter !== undefined
          ? this._isAutoJumperAutorouter(phaseAutorouterConfig)
          : isAutoJumperPreset
      const phaseIsLaserPrefabPreset =
        routingPhasePlan.autorouter !== undefined
          ? this._isLaserPrefabAutorouter(phaseAutorouterConfig)
          : isLaserPrefabPreset

      if (phaseIsAutoJumperPreset) {
        simpleRouteJson.allowJumpers = true
        if (phaseAutorouterConfig.availableJumperTypes) {
          simpleRouteJson.availableJumperTypes =
            phaseAutorouterConfig.availableJumperTypes
        }
      }

      const fanoutMode = phaseAutorouterConfig.preset
      if (
        (fanoutMode === "fanout" || fanoutMode === "single_layer_fanout") &&
        !routingPhasePlan.fanoutRegionPcbGroupId &&
        !getPrecomputedRoutingResult
      ) {
        routingPhasePlan.fanoutBounds = FanoutAutorouter.resolveFanoutBounds(
          simpleRouteJson,
          {
            mode: fanoutMode,
            busFanoutDirections: routingPhasePlan.busFanoutDirections,
            fanoutBounds: routingPhasePlan.fanoutBounds,
            fanoutBoundaryPadding: routingPhasePlan.fanoutBoundaryPadding,
            fanoutRoutingLayers: routingPhasePlan.fanoutRoutingLayers,
            allowBlindAndBuriedVias: simpleRouteJson.allowBlindAndBuriedVias,
          },
        )
      }

      if (phaseStageIndex === 0) {
        emitRoutingPhaseDebugObject(
          routingPhasePlan,
          routingPhasePlan.fanoutBounds ?? simpleRouteJson.bounds,
        )
      }

      if (debug.enabled) {
        ;(global as any).debugOutputArray?.push({
          name: `simpleroutejson-${this.props.name}.json`,
          obj: simpleRouteJson,
        })
      }

      if (debug.enabled) {
        const graphicsObject = convertSrjToGraphicsObject(
          simpleRouteJson as any,
        ) as GraphicsObject
        graphicsObject.title = `autorouting-${this.props.name}`
        ;(global as any).debugGraphics?.push(graphicsObject)
      }

      const autorouterVersion =
        phaseAutorouterConfig.autorouterVersion ?? this.props.autorouterVersion
      const effortLevel = this.props.autorouterEffortLevel
      const effort = effortLevel
        ? Number.parseInt(effortLevel.replace("x", ""), 10)
        : undefined
      const commonAutorouterOptions: AutorouterOptions = {
        capacityDepth: phaseAutorouterConfig.capacityDepth,
        targetMinCapacity: phaseAutorouterConfig.targetMinCapacity,
        platformConfig: this.root?.platform,
        useAssignableSolver: phaseIsLaserPrefabPreset || isSingleLayerBoard,
        useAutoJumperSolver: phaseIsAutoJumperPreset,
        useLaserPrefabSolver: phaseIsLaserPrefabPreset,
        autorouterVersion,
        effort,
      }
      const autorouterName = isTestPointPhase
        ? "test_points"
        : getPrecomputedRoutingResult
          ? "precomputed"
          : phaseAutorouterConfig.algorithmFn
            ? "custom"
            : localAutorouterStrategy.name
      const solverName =
        isTestPointPhase ||
        getPrecomputedRoutingResult ||
        phaseAutorouterConfig.algorithmFn
          ? undefined
          : localAutorouterStrategy.getSolverName(commonAutorouterOptions)
      const localAutoroutingCacheSolverOptions = {
        autorouterName,
        solverName,
        capacityDepth: commonAutorouterOptions.capacityDepth,
        targetMinCapacity: commonAutorouterOptions.targetMinCapacity,
        useAssignableSolver: commonAutorouterOptions.useAssignableSolver,
        useAutoJumperSolver: commonAutorouterOptions.useAutoJumperSolver,
        useLaserPrefabSolver: commonAutorouterOptions.useLaserPrefabSolver,
        useTraceSimplificationSolver:
          phaseAutorouterConfig.preset === "simplify",
        autorouterVersion: commonAutorouterOptions.autorouterVersion,
        effort: commonAutorouterOptions.effort,
      }

      const cacheEngine =
        isTestPointPhase ||
        getPrecomputedRoutingResult ||
        phaseAutorouterConfig.algorithmFn ||
        !localAutorouterStrategy.cacheable
          ? undefined
          : this.root?.platform?.localCacheEngine
      const cacheKey = cacheEngine
        ? getLocalAutoroutingCacheKey(
            simpleRouteJson,
            localAutoroutingCacheSolverOptions,
          )
        : undefined
      const cachedResult = cacheKey
        ? await getCachedLocalAutoroutingPhaseResult({ cacheEngine, cacheKey })
        : null
      const cacheDisabledReason = getPrecomputedRoutingResult
        ? "precomputed"
        : phaseAutorouterConfig.algorithmFn
          ? "custom_algorithm"
          : !localAutorouterStrategy.cacheable
            ? "strategy_not_cacheable"
            : !cacheEngine
              ? "no_cache_engine"
              : undefined
      const autoroutingMetadata = {
        routingPhaseIndex: routingPhasePlan.routingPhaseIndex,
        _actualRoutingPhaseOrderIndex: routingStageIndex,
        phaseOrdinal: routingStageIndex + 1,
        phaseCount: routingStages.length,
        connectionCount: simpleRouteJson.connections.length,
        obstacleCount: simpleRouteJson.obstacles.length,
        previousTraceCount: simpleRouteJson.traces?.length ?? 0,
        isReroutePhase,
        autorouterName,
        autorouterVersion,
        solverName,
        effort,
        cacheStatus: cacheEngine ? (cachedResult ? "hit" : "miss") : "disabled",
        cacheKey,
        cacheDisabledReason,
      } as const

      this.root?.emit("autorouting:start", {
        type: "autorouting:start",
        subcircuit_id: this.subcircuit_id,
        componentDisplayName: this.getString(),
        ...(routingPhasePlan.phaseName !== undefined
          ? {
              phaseName: routingPhasePlan.phaseName,
              phaseStageIndex,
              phaseStageCount,
            }
          : {}),
        ...autoroutingMetadata,
        simpleRouteJson,
      })
      let autorouter: GenericLocalAutorouter | undefined

      try {
        const runAutorouter = async (
          activeAutorouter: GenericLocalAutorouter,
        ): Promise<SimplifiedPcbTrace[]> => {
          const routingPromise = new Promise<SimplifiedPcbTrace[]>(
            (resolve, reject) => {
              activeAutorouter.on("complete", (event) => {
                debug(`[${this.getString()}] local autorouting complete`)
                resolve(event.traces)
              })

              activeAutorouter.on("error", (event) => {
                debug(
                  `[${this.getString()}] local autorouting error: ${event.error.message}`,
                )
                routingError = event.error
                reject(event.error)
              })
            },
          )

          activeAutorouter.on("progress", (event) => {
            this.root?.emit("autorouting:progress", {
              subcircuit_id: this.subcircuit_id,
              componentDisplayName: this.getString(),
              ...(routingPhasePlan.phaseName !== undefined
                ? {
                    phaseName: routingPhasePlan.phaseName,
                    phaseStageIndex,
                    phaseStageCount,
                  }
                : {}),
              ...autoroutingMetadata,
              ...event,
              type: "autorouting:progress",
            })
          })

          activeAutorouter.start()
          return await routingPromise
        }
        let traces: SimplifiedPcbTrace[]
        let precomputedOutputSimpleRouteJson: SimpleRouteJson | undefined
        if (isTestPointPhase) {
          const settings = routingPhasePlan.testPointOptions!
          const selectedTraces = (simpleRouteJson.traces ?? []).filter(
            (trace) => traceMatchesRoutingPhase(trace, routingPhasePlan),
          )
          if (
            selectedTraces.some((trace) =>
              fixedTraceIds.has(trace.pcb_trace_id),
            )
          ) {
            throw new Error("Test point phases cannot modify fixed PCB paths")
          }
          if (selectedTraces.length === 0)
            throw new Error("Test point phase has no selected routed traces")
          const probeInput = {
            ...simpleRouteJson,
            obstacles: [
              ...simpleRouteJson.obstacles,
              ...db.pcb_component
                .list()
                .filter((component) => !component.do_not_place)
                .map((component) => ({
                  type: "rect" as const,
                  center: component.center,
                  width: component.width,
                  height: component.height,
                  layers: [component.layer],
                  ccwRotationDegrees: component.rotation,
                  connectedTo: [],
                })),
            ],
          }
          const testPointAutorouter = new TestPointAutorouter(probeInput, {
            ...settings,
            requests: selectedTraces.map((trace, index) => ({
              name: `TP_AUTO_${routingStageIndex + 1}_${index + 1}`,
              pcbTraceId: trace.pcb_trace_id,
              layer: settings.layer,
              diameter: settings.diameter,
            })),
          })
          autorouter = testPointAutorouter
          traces = await runAutorouter(testPointAutorouter)
          const result = testPointAutorouter.getOutputSimpleRouteJson()
          for (const point of testPointAutorouter.getTestPoints()) {
            const trace = selectedTraces.find(
              (trace) => trace.pcb_trace_id === point.pcbTraceId,
            )!
            const routedSourceId = getSourceTraceIdForRoutedTrace({
              db,
              trace: {
                ...trace,
                source_trace_id: trace.connection_name,
              },
              subcircuit_id: this.subcircuit_id,
            })
            // A net route resolves to its source_net; the test point joins
            // that net through one of the net's own source traces.
            const sourceTraceId = routedSourceId
              ? (db.source_trace.get(routedSourceId)?.source_trace_id ??
                db.source_trace
                  .list()
                  .find((sourceTrace) =>
                    sourceTrace.connected_source_net_ids.includes(
                      routedSourceId,
                    ),
                  )?.source_trace_id)
              : undefined
            if (!sourceTraceId) {
              throw new Error(
                `Test point ${point.name} has no source connection`,
              )
            }
            outputTestPoints.push({ ...point, sourceTraceId })
          }
          traces = result.traces!
          precomputedOutputSimpleRouteJson = result as SimpleRouteJson
          // Reserve the new copper for all subsequent phases.
          baseSimpleRouteJson = {
            ...baseSimpleRouteJson,
            obstacles: [
              ...baseSimpleRouteJson.obstacles,
              ...result.obstacles.slice(probeInput.obstacles.length),
            ],
          }
          for (const trace of selectedTraces)
            fixedTraceIds.add(trace.pcb_trace_id)
        } else if (getPrecomputedRoutingResult) {
          const result = getPrecomputedRoutingResult(simpleRouteJson)
          traces = result.traces
          precomputedOutputSimpleRouteJson = result.outputSimpleRouteJson
          for (const trace of traces) fixedTraceIds.add(trace.pcb_trace_id)
        } else if (cachedResult) {
          debug(`[${this.getString()}] using cached local autorouting result`)
          traces = cachedResult.traces
        } else {
          if (phaseAutorouterConfig.algorithmFn) {
            autorouter =
              await phaseAutorouterConfig.algorithmFn(simpleRouteJson)
          } else {
            const next = routingStages[routingStageIndex + 1]
            let nextConnections: SimpleRouteJson["connections"] | undefined
            if (
              localAutorouterStrategy.name === "bus_lanes" &&
              next?.strategy.name === "tscircuit" &&
              !next.usesPreviousStageOutput &&
              !next.autorouterConfig.algorithmFn
            ) {
              nextConnections = Group_filterSimpleRouteJsonForPhase(
                baseSimpleRouteJson,
                next.routingPhasePlan,
              ).connections
            }
            autorouter = localAutorouterStrategy.create({
              nextConnections,
              simpleRouteJson,
              hasLaterBusRequest: routingStages
                .slice(routingStageIndex + 1)
                .some((stage) => stage.strategy.name === "bus_lanes"),
              onSolverEnded: (event) =>
                this.root?.emit("solver:ended", {
                  ...event,
                  type: "solver:ended",
                  componentName: this.getString(),
                }),
              commonAutorouterOptions,
              busFanoutDirections: routingPhasePlan.busFanoutDirections,
              fanoutBounds: routingPhasePlan.fanoutBounds,
              fanoutRoutingLayers: routingPhasePlan.fanoutRoutingLayers,
              allowBlindAndBuriedVias: simpleRouteJson.allowBlindAndBuriedVias,
              componentNamesById: getPcbComponentNamesById(db),
              onSolverStarted: ({
                solverName,
                solverParams,
                solverConstructorArgs,
              }) =>
                this.root?.emit("solver:started", {
                  type: "solver:started",
                  solverName,
                  solverParams,
                  solverConstructorArgs,
                  componentName: this.getString(),
                }),
            })
          }

          if (!autorouter) {
            throw new Error("Failed to create local autorouter")
          }
          traces = await runAutorouter(autorouter)
        }

        let transformedSimpleRouteJson =
          precomputedOutputSimpleRouteJson ??
          autorouter?.getOutputSimpleRouteJson?.()
        if (
          localAutorouterStrategy.preserveOutputTraces &&
          transformedSimpleRouteJson?.traces
        ) {
          // Local escapes may return only their new copper. Keep earlier SRJ
          // traces in the handoff, with returned replacements authoritative.
          transformedSimpleRouteJson = {
            ...transformedSimpleRouteJson,
            traces: getAccumulatedPcbTracesWithStageOutputReplacements({
              accumulatedPcbTraces: simpleRouteJson.traces ?? [],
              stageOutputPcbTraces: transformedSimpleRouteJson.traces,
            }),
          }
        }
        if (
          transformedSimpleRouteJson &&
          !usesPreviousStageOutput &&
          ["fanout", "single_layer_fanout", "dogbone"].includes(
            phaseAutorouterConfig.preset ?? "",
          ) &&
          routingPhasePlan.routingPcbGroupId
        ) {
          const synchronizedFanout = Group_syncFanoutExitsWithGlobalConnections(
            {
              fanoutInputSimpleRouteJson: simpleRouteJson,
              fanoutOutputSimpleRouteJson: transformedSimpleRouteJson,
              baseSimpleRouteJson,
              routingPhasePlan,
            },
          )
          baseSimpleRouteJson = synchronizedFanout.baseSimpleRouteJson
          transformedSimpleRouteJson =
            synchronizedFanout.downstreamSimpleRouteJson

          for (const synchronizedPoint of synchronizedFanout.synchronizedBreakoutPoints) {
            const breakoutPoint = db.pcb_breakout_point
              .list()
              .find(
                (point) =>
                  point.pcb_group_id === synchronizedPoint.routingPcbGroupId &&
                  point.source_trace_id === synchronizedPoint.sourceTraceId &&
                  Math.abs(point.x - synchronizedPoint.previousPoint.x) <=
                    1e-6 &&
                  Math.abs(point.y - synchronizedPoint.previousPoint.y) <= 1e-6,
              )
            if (!breakoutPoint) continue
            db.pcb_breakout_point.update(breakoutPoint.pcb_breakout_point_id, {
              x: synchronizedPoint.fanoutExitPoint.x,
              y: synchronizedPoint.fanoutExitPoint.y,
              layer: synchronizedPoint.fanoutExitPoint.layer as LayerRef,
            })
          }
        }
        // A transformed routing problem hands completed copper to the next
        // stage; preserve it instead of treating it as a rerouting seed.
        if (localAutorouterStrategy.preserveOutputTraces) {
          for (const trace of traces) fixedTraceIds.add(trace.pcb_trace_id)
        }
        let stageOutputTraces = traces
        if (transformedSimpleRouteJson?.traces) {
          stageOutputTraces = transformedSimpleRouteJson.traces
        } else if (usesPreviousStageOutput) {
          stageOutputTraces =
            getAccumulatedPcbTracesWithStageOutputReplacements({
              accumulatedPcbTraces: simpleRouteJson.traces ?? [],
              stageOutputPcbTraces: traces,
            })
        }
        let eventOutputPcbTraces = stageOutputTraces
        if (
          !transformedSimpleRouteJson &&
          !usesPreviousStageOutput &&
          routingPhasePlan.routingPhaseIndex !== null
        ) {
          eventOutputPcbTraces =
            getAccumulatedPcbTracesWithStageOutputReplacements({
              accumulatedPcbTraces: simpleRouteJson.traces ?? [],
              stageOutputPcbTraces: traces,
            })
        }
        const outputSimpleRouteJson = {
          ...(transformedSimpleRouteJson ?? simpleRouteJson),
          traces: eventOutputPcbTraces,
        }
        previousStageOutputSimpleRouteJson = transformedSimpleRouteJson
          ? outputSimpleRouteJson
          : undefined

        const computeCostSummary = cachedResult
          ? cachedResult.computeCostSummary
          : autorouter?.getComputeCostSummary?.()
        if (!cachedResult && cacheKey) {
          await cacheLocalAutoroutingPhaseResult({
            cacheEngine,
            cacheKey,
            result: {
              ...simpleRouteJson,
              traces,
              ...(computeCostSummary !== undefined
                ? { computeCostSummary }
                : {}),
            },
          })
        }

        const savedPhasePaths = getAutoroutingPhasePcbTracePaths({
          group:
            (this.selectAll("group") as Group[]).find(
              (group) =>
                group.pcb_group_id === routingPhasePlan.fanoutRegionPcbGroupId,
            ) ??
            routingPhasePlan.autoroutingPhase?.getGroup() ??
            this,
          subcircuit: this,
          input: simpleRouteJson,
          traces,
          isFanout: ["fanout", "single_layer_fanout", "dogbone"].includes(
            phaseAutorouterConfig.preset ?? "",
          ),
        })

        // Create source_traces for interconnect ports that were connected via
        // off-board paths during routing. This allows DRC to understand that
        // these ports are intentionally connected.
        if (autorouter?.getConnectedOffboardObstacles) {
          const connectedOffboardObstacles =
            autorouter.getConnectedOffboardObstacles()
          createSourceTracesFromOffboardConnections({
            db,
            connectedOffboardObstacles,
            simpleRouteJson,
            subcircuit_id: this.subcircuit_id,
          })
        }

        // Get jumper output from solver
        const solver = (autorouter as any)?.solver
        if (solver?.getOutputJumpers) {
          const jumpers = solver.getOutputJumpers() ?? []
          validateAutoplacedJumpers({
            db,
            desiredConnMap,
            output_jumpers: jumpers,
          })
          outputJumpers.push(...jumpers)
        }

        if (isRegionReroutePhase && rerouteOriginalSrj) {
          for (const trace of rerouteOriginalSrj.traces ?? []) {
            if (trace.type === "pcb_trace") {
              pcbTraceIdsToDelete.add(trace.pcb_trace_id)
            }
          }
          const reconnectedSrj = reconnectReroutedSimpleRouteJsonRegion(
            rerouteOriginalSrj as AutorouterSimpleRouteJson,
            {
              ...simpleRouteJson,
              traces: [...(simpleRouteJson.traces ?? []), ...traces],
            } as AutorouterSimpleRouteJson,
          ) as SimpleRouteJson
          outputTraces.splice(
            0,
            outputTraces.length,
            ...(reconnectedSrj.traces ?? []),
          )
        } else if (isConnectionReroutePhase) {
          const retainedPcbTraces = outputTraces.filter(
            (trace) => !traceMatchesRoutingPhase(trace, routingPhasePlan),
          )
          outputTraces.splice(
            0,
            outputTraces.length,
            ...getAccumulatedPcbTracesWithStageOutputReplacements({
              accumulatedPcbTraces: retainedPcbTraces,
              stageOutputPcbTraces: stageOutputTraces,
            }),
          )
        } else {
          if (preservesExistingTraceInput) {
            for (const existingTrace of existingRerouteSeedTraces) {
              // Fixed copper remains unchanged in the database.
              if (
                !isTestPointPhase &&
                fixedTraceIds.has(existingTrace.pcb_trace_id)
              )
                continue
              pcbTraceIdsToDelete.add(existingTrace.pcb_trace_id)
            }
          }
          outputTraces.splice(
            0,
            outputTraces.length,
            ...getAccumulatedPcbTracesWithStageOutputReplacements({
              accumulatedPcbTraces: outputTraces,
              stageOutputPcbTraces: stageOutputTraces,
            }),
          )
        }

        // Pours need their final clearance render. Generated components and
        // authored assignable vias need one final materialization/ownership pass.
        const followingStage = routingStages[routingStageIndex + 1]
        if (
          hasPhasedAutorouting &&
          followingStage?.routingPhasePlan !== routingPhasePlan
        ) {
          const immutableInputTraceIds = new Set(
            (simpleRouteJson.traces ?? [])
              .filter(
                (trace) =>
                  trace.isFixed === true &&
                  !completedPhaseTraceIds.has(trace.pcb_trace_id),
              )
              .map((trace) => trace.pcb_trace_id),
          )
          for (const trace of stageOutputTraces) {
            if (
              !fixedTraceIds.has(trace.pcb_trace_id) &&
              !immutableInputTraceIds.has(trace.pcb_trace_id)
            ) {
              completedPhaseTraceIds.add(trace.pcb_trace_id)
            }
          }
        }
        const acceptedTracePhase =
          phaseStageIndex + 1 === phaseStageCount &&
          routingStageIndex + 1 < routingStages.length &&
          !(this._getBoard() ?? this)
            .getDescendants()
            .some((component) => component.componentName === "CopperPour") &&
          db.pcb_copper_pour.list().length === 0 &&
          !db.pcb_via.list().some((via) => via.net_is_assignable) &&
          outputJumpers.length === 0 &&
          outputTestPoints.length === 0 &&
          !outputTraces.some((trace) =>
            trace.route.some((point) => point.route_type === "jumper"),
          )
        if (acceptedTracePhase) {
          // Saved paths can complete inside the render that starts this effect.
          // Publish after that render has finished clearing its dirty flags.
          await Promise.resolve()
          // Rendering normalizes routes. Later solvers must keep the untouched
          // accepted SRJ, and parent subcircuits must still wait for the final result.
          this._acceptedAutoroutingPhaseResult = {
            output_pcb_traces: structuredClone(outputTraces),
            pcb_trace_ids_to_be_replaced: [...pcbTraceIdsToDelete],
          }
          this._markDirty("PcbTraceRender")
        }

        this.root?.emit("autorouting:end", {
          ...savedPhasePaths,
          ...(computeCostSummary !== undefined ? { computeCostSummary } : {}),
          type: "autorouting:end",
          subcircuit_id: this.subcircuit_id,
          componentDisplayName: this.getString(),
          ...(routingPhasePlan.phaseName !== undefined
            ? {
                phaseName: routingPhasePlan.phaseName,
                phaseStageIndex,
                phaseStageCount,
              }
            : {}),
          ...autoroutingMetadata,
          simpleRouteJson: outputSimpleRouteJson,
        })
        if (acceptedTracePhase) {
          // Let the normal render loop publish accepted copper before the next
          // solver starts work. The routing async effect remains pending.
          await new Promise<void>((resolve) => setTimeout(resolve, 0))
        }
      } catch (error) {
        const { db } = this.root!
        // Record the error
        db.pcb_autorouting_error.insert({
          pcb_error_id: `pcb_autorouter_error_subcircuit_${this.subcircuit_id}`,
          error_type: "pcb_autorouting_error",
          message: error instanceof Error ? error.message : String(error),
        })

        const computeCostSummary = autorouter?.getComputeCostSummary?.()
        this.root?.emit("autorouting:error", {
          ...(computeCostSummary !== undefined ? { computeCostSummary } : {}),
          type: "autorouting:error",
          subcircuit_id: this.subcircuit_id,
          componentDisplayName: this.getString(),
          ...(routingPhasePlan.phaseName !== undefined
            ? {
                phaseName: routingPhasePlan.phaseName,
                phaseStageIndex,
                phaseStageCount,
              }
            : {}),
          ...autoroutingMetadata,
          error: {
            message: error instanceof Error ? error.message : String(error),
          },
          simpleRouteJson,
        })

        if (outputTraces.length === 0 || !routingError) throw error

        // Publish completed phases, then propagate the failed phase as before.
        break
      } finally {
        // Ensure the autorouter is stopped
        autorouter?.stop()
      }
    }

    // Store the result
    this._asyncAutoroutingResult = {
      output_pcb_traces: outputTraces,
      output_jumpers: outputJumpers,
      output_test_points: outputTestPoints,
      pcb_trace_ids_to_be_replaced: [...pcbTraceIdsToDelete],
    }

    // Mark the component as needing to re-render the PCB traces
    this._markDirty("PcbTraceRender")

    if (routingError) throw routingError
  }

  _startAsyncAutorouting() {
    if (this._hasStartedAsyncAutorouting) return
    this._hasStartedAsyncAutorouting = true
    if (this._getAutorouterConfig().local) {
      this._queueAsyncEffect("autorouting", async () => {
        try {
          await this._runLocalAutorouting()
        } catch (error) {
          if (!(error instanceof RoutingPhasePreparationError)) throw error

          // Matching constraints can fail before the per-stage solver catch.
          const { db } = this.root!
          const pcbErrorId = `pcb_autorouter_error_subcircuit_${this.subcircuit_id}`
          const alreadyRecorded = db.pcb_autorouting_error
            .list()
            .some(
              (recordedError) =>
                recordedError.pcb_error_id === pcbErrorId &&
                recordedError.message === error.message,
            )
          if (!alreadyRecorded) {
            db.pcb_autorouting_error.insert({
              pcb_error_id: pcbErrorId,
              error_type: "pcb_autorouting_error",
              message: error.message,
              subcircuit_id: this.subcircuit_id ?? undefined,
            })
            this.root?.emit("autorouting:error", {
              type: "autorouting:error",
              subcircuit_id: this.subcircuit_id!,
              componentDisplayName: this.getString(),
              error: { message: error.message },
            })
          }
          throw error
        }
      })
    } else {
      this._queueAsyncEffect("make-http-autorouting-request", async () =>
        this._runEffectMakeHttpAutoroutingRequest(),
      )
    }
  }

  doInitialPcbTraceRender() {
    const debug = Debug("tscircuit:core:doInitialPcbTraceRender")
    if (!this.isSubcircuit) return
    if (this.root?.pcbDisabled) return
    if (
      this.root?.pcbRoutingDisabled ||
      this.getInheritedProperty("routingDisabled")
    )
      return
    if (this._isInflatedFromCircuitJson) return
    if (this._isLegacyAutorouterDisabled()) return
    if (this._shouldUseTraceByTraceRouting()) return

    if (!this._areChildSubcircuitsRouted()) {
      debug(
        `[${this.getString()}] child subcircuits are not routed, skipping async autorouting until subcircuits routed`,
      )
      return
    }

    debug(
      `[${this.getString()}] no child subcircuits to wait for, initiating async routing`,
    )
    if (!this._hasTracesToRoute()) return
    const shouldSkipBecauseOfPlacementErrors =
      shouldSkipAutoroutingBecauseOfPlacementErrors({
        component: this,
        subcircuit: this,
      })
    const shouldSkipBecauseOfTraceLengthViolations =
      shouldSkipAutoroutingBecauseOfTraceLengthViolations({
        component: this,
        subcircuit: this,
      })
    if (
      shouldSkipBecauseOfPlacementErrors ||
      shouldSkipBecauseOfTraceLengthViolations
    )
      return
    this._startAsyncAutorouting()
  }

  doInitialSchematicTraceRender() {
    if (this._parsedProps.showAsSchematicBox) return
    Group_doInitialSchematicTraceRender(this as any)
  }

  doInitialSchematicSheetRender(): void {
    Group_doInitialSchematicSheetRender(this)
  }

  updateSchematicSheetRender(): void {
    Group_updateSchematicSheetRender(this)
  }

  updatePcbTraceRender() {
    const debug = Debug("tscircuit:core:updatePcbTraceRender")
    debug(`[${this.getString()}] updating...`)
    if (!this.isSubcircuit) return
    if (this.root?.pcbDisabled) return
    if (
      this.root?.pcbRoutingDisabled ||
      this.getInheritedProperty("routingDisabled")
    )
      return
    if (this._isInflatedFromCircuitJson) return
    if (this._isLegacyAutorouterDisabled()) return
    if (
      this._shouldRouteAsync() &&
      this._hasTracesToRoute() &&
      !this._hasStartedAsyncAutorouting
    ) {
      if (this._areChildSubcircuitsRouted()) {
        const shouldSkipBecauseOfPlacementErrors =
          shouldSkipAutoroutingBecauseOfPlacementErrors({
            component: this,
            subcircuit: this,
          })
        const shouldSkipBecauseOfTraceLengthViolations =
          shouldSkipAutoroutingBecauseOfTraceLengthViolations({
            component: this,
            subcircuit: this,
          })
        if (
          shouldSkipBecauseOfPlacementErrors ||
          shouldSkipBecauseOfTraceLengthViolations
        )
          return
        debug(
          `[${this.getString()}] child subcircuits are now routed, starting async autorouting`,
        )
        this._startAsyncAutorouting()
      }
      return
    }

    const autoroutingResult =
      this._asyncAutoroutingResult ?? this._acceptedAutoroutingPhaseResult
    if (
      !autoroutingResult ||
      autoroutingResult === this._renderedAutoroutingResult
    )
      return
    if (this._shouldUseTraceByTraceRouting()) return

    if (autoroutingResult.output_simple_route_json) {
      debug(
        `[${this.getString()}] updating PCB traces from simple route json (${autoroutingResult.output_simple_route_json.traces?.length} traces)`,
      )
      this._updatePcbTraceRenderFromSimpleRouteJson()
      this._renderedAutoroutingResult = autoroutingResult
      return
    }

    if (autoroutingResult.output_pcb_traces) {
      debug(
        `[${this.getString()}] updating PCB traces from ${autoroutingResult.output_pcb_traces.length} traces`,
      )
      this._renderedAutoroutingPcbTraceIds =
        this._updatePcbTraceRenderFromPcbTraces(autoroutingResult)
      this._renderedAutoroutingResult = autoroutingResult
      this._acceptedAutoroutingPhaseResult = null
      return
    }
  }

  _updatePcbTraceRenderFromSimpleRouteJson() {
    const { db } = this.root!
    const { traces: routedTraces } =
      this._asyncAutoroutingResult!.output_simple_route_json!

    if (!routedTraces) return

    // Delete any previously created traces
    // TODO

    // Apply each routed trace to the corresponding circuit trace
    // const circuitTraces = this.selectAll("trace") as Trace[]
    for (const routedTrace of routedTraces) {
      // SRJ names identify declared source connections. Copper geometry must
      // not choose the intended owner when the routed endpoint is wrong.
      const sourceConnectionId = routedTrace.connection_name
      const sourceOwnerId = sourceConnectionId
        ? (db.source_trace.get(sourceConnectionId)?.source_trace_id ??
          db.source_net.get(sourceConnectionId)?.source_net_id)
        : undefined
      const cjRoute = routedTrace.route.map((point) => {
        if (point.route_type !== "through_obstacle") return point

        return {
          route_type: "through_pad",
          start: point.start,
          end: point.end,
          start_layer: point.from_layer,
          end_layer: point.to_layer,
          width: point.width,
          circuitJsonMetadata: point.circuitJsonMetadata,
        }
      })
      // const circuitTrace = circuitTraces.find(
      //   (t) => t.source_trace_id === routedTrace.,
      // )

      // Create the PCB trace with the routed path
      // TODO use upsert to make sure we're not re-creating traces
      const pcb_trace = db.pcb_trace.insert({
        subcircuit_id: this.subcircuit_id!,
        route: getCircuitJsonPcbTraceRoute(cjRoute as any),
        source_trace_id: sourceOwnerId,
      })
      claimSrjAssignablePcbViasTraversedByRoute({
        db,
        pcbTrace: pcb_trace,
        routeWithSrjMetadata: cjRoute,
      })
      // circuitTrace.pcb_trace_id = pcb_trace.pcb_trace_id

      // Create vias for any layer transitions
      // for (const point of routedTrace.route) {
      //   if (point.route_type === "via") {
      //     db.pcb_via.insert({
      //       pcb_trace_id: pcb_trace.pcb_trace_id,
      //       x: point.x,
      //       y: point.y,
      //       hole_diameter: 0.3,
      //       outer_diameter: 0.6,
      //       layers: [point.from_layer as LayerRef, point.to_layer as LayerRef],
      //       from_layer: point.from_layer as LayerRef,
      //       to_layer: point.to_layer as LayerRef,
      //     })
      //   }
      // }
    }
  }

  _updatePcbTraceRenderFromPcbTraces(
    autoroutingResult: GroupAutoroutingResult,
  ) {
    const { output_pcb_traces, output_jumpers, pcb_trace_ids_to_be_replaced } =
      autoroutingResult
    const emittedPcbTraceIds: PcbTraceId[] = []
    if (!output_pcb_traces) return emittedPcbTraceIds

    const { db } = this.root!
    const testPoints = autoroutingResult.output_test_points
    if (testPoints?.length) {
      materializeRoutedTestPoints(db, testPoints, this.subcircuit_id!)
      autoroutingResult.output_test_points = []
    }

    // Delete any previously created traces
    // TODO

    // Apply each routed trace to the corresponding circuit trace
    const pcbStyle = this.getInheritedMergedProperty("pcbStyle")
    const { holeDiameter, padDiameter } = getViaDiameterDefaults(pcbStyle)
    const boardComponent = this._getBoard()
    const board = boardComponent?.pcb_board_id
      ? db.pcb_board.get(boardComponent.pcb_board_id)
      : db.pcb_board.list()[0]
    const stackup =
      board && db.pcb_stackup.getWhere({ pcb_board_id: board.pcb_board_id })
    const layerDepths = stackup && getCopperLayerDepths(stackup)
    const routedViaHoleDiameter = board?.min_via_hole_diameter ?? holeDiameter
    const routedViaPadDiameter = board?.min_via_pad_diameter ?? padDiameter

    // First, create jumper components from getOutputJumpers() result
    if (output_jumpers && output_jumpers.length > 0) {
      insertAutoplacedJumpers({
        db,
        output_jumpers,
        subcircuit_id: this.subcircuit_id,
      })
    }

    deleteExistingPcbTracesReplacedBy({
      group: this,
      outputPcbTraces: output_pcb_traces,
      pcbTraceIdsToReplace: [
        ...(pcb_trace_ids_to_be_replaced ?? []),
        ...this._renderedAutoroutingPcbTraceIds,
      ],
    })

    // Preserve one Circuit JSON via per physical same-net transition even when
    // multiple logical traces contain that shared route point.
    const materializedPcbVias = db.pcb_via.list()
    // Jumpers have been inserted above; pad geometry is fixed for this batch.
    const jumperPadInfos = getJumperPadInfos(db)

    for (const pcb_trace of output_pcb_traces) {
      // vias can be included
      if (pcb_trace.type !== "pcb_trace") continue

      pcb_trace.subcircuit_id ??= this.subcircuit_id!

      let cjRoute = pcb_trace.route.map((point: any) => {
        if (point.route_type !== "through_obstacle") return point
        return {
          route_type: "through_pad",
          start: point.start,
          end: point.end,
          start_layer: point.from_layer,
          end_layer: point.to_layer,
          width: point.width,
          circuitJsonMetadata: point.circuitJsonMetadata,
        }
      })
      const routeSourceTraceId = getSourceTraceIdForRoutedTrace({
        db,
        trace: {
          ...pcb_trace,
          route: cjRoute,
        },
        subcircuit_id: this.subcircuit_id,
      })
      const routeBeforeSourceOrientation = cjRoute
      cjRoute = ensureRouteStartsAtSourceTraceStart({
        db,
        route: cjRoute as PcbTrace["route"],
        routeThicknessMode: pcb_trace.route_thickness_mode,
        sourceTraceId: routeSourceTraceId,
      })
      if (cjRoute !== routeBeforeSourceOrientation) {
        Object.assign(
          pcb_trace,
          getReversedPcbTraceRouteIndices({
            routePointCount: cjRoute.length,
            trace: pcb_trace,
          }),
        )
      }
      pcb_trace.route = cjRoute as typeof pcb_trace.route

      // Split traces at jumper locations (based on explicit jumper route markers)
      let segments = splitPcbTracesOnJumperSegments(cjRoute)

      // If no explicit jumper splits, use the original route
      if (segments === null) {
        segments = [cjRoute]
      }

      // Add port IDs to trace segments at jumper pad locations
      const processedSegments = addPortIdsToTracesAtJumperPads(
        segments,
        jumperPadInfos,
      )

      // Insert each segment as a separate trace
      for (const segment of processedSegments) {
        if (segment.length > 0) {
          const circuitJsonSegment = getCircuitJsonPcbTraceRoute(
            segment as PcbTraceRoutePointWithSrjMetadata[],
          )
          const sourceTraceId = getSourceTraceIdForRoutedTrace({
            db,
            trace: {
              ...pcb_trace,
              route: circuitJsonSegment,
            },
            subcircuit_id: this.subcircuit_id,
          })
          const insertedPcbTrace = db.pcb_trace.insert({
            ...pcb_trace,
            pcb_panel_id: getOwningPanel(this)?.pcb_panel_id ?? undefined,
            source_trace_id: sourceTraceId,
            route: circuitJsonSegment,
            ...(layerDepths && {
              trace_length: getTraceLength(circuitJsonSegment, layerDepths),
            }),
          })
          emittedPcbTraceIds.push(insertedPcbTrace.pcb_trace_id)
          claimSrjAssignablePcbViasTraversedByRoute({
            db,
            pcbTrace: insertedPcbTrace,
            routeWithSrjMetadata: segment,
          })
        }
      }
    }

    // Create vias for layer transitions (this shouldn't be necessary, but
    // the Circuit JSON spec is ambiguous as to whether a via should have a
    // separate element from the route)
    for (const pcb_trace of output_pcb_traces) {
      if (pcb_trace.type === "pcb_via") {
        // TODO handling here- may need to handle if redundant with pcb_trace
        // below (i.e. don't insert via if one already exists at that location)
        continue
      }
      if (pcb_trace.type === "pcb_trace") {
        const sourceTraceId = getSourceTraceIdForRoutedTrace({
          db,
          trace: pcb_trace,
          subcircuit_id: this.subcircuit_id,
        })
        // NOTE: inputConnectionName isn't really robust- this is from the
        // SRJ we provided to the autorouter- use with caution!
        const { connection_name: inputConnectionName } = pcb_trace as any

        let subcircuitConnectivityMapKey: string | undefined
        if (sourceTraceId) {
          subcircuitConnectivityMapKey =
            db.source_trace.get(sourceTraceId)?.subcircuit_connectivity_map_key
        }
        if (!subcircuitConnectivityMapKey && inputConnectionName) {
          const sourceNet = db.source_net.get(inputConnectionName)
          if (sourceNet) {
            subcircuitConnectivityMapKey =
              sourceNet.subcircuit_connectivity_map_key
          }
        }

        for (const point of pcb_trace.route) {
          if (point.route_type === "via") {
            const routedViaPoint = point as typeof point & {
              via_diameter?: number
              via_hole_diameter?: number
              outer_diameter?: number
              hole_diameter?: number
              layers?: string[]
            }
            const fromLayer = point.from_layer as LayerRef
            const toLayer = point.to_layer as LayerRef
            const pcbVia = {
              pcb_trace_id: pcb_trace.pcb_trace_id,
              x: point.x,
              y: point.y,
              hole_diameter:
                routedViaPoint.via_hole_diameter ??
                routedViaPoint.hole_diameter ??
                routedViaHoleDiameter,
              outer_diameter:
                routedViaPoint.via_diameter ??
                routedViaPoint.outer_diameter ??
                routedViaPadDiameter,
              layers: getAutoroutedViaLayers({
                fromLayer,
                toLayer,
                layerCount: this._getSubcircuitLayerCount(),
                allowBlindAndBuriedVias:
                  board?.allow_blind_and_buried_vias ?? false,
                physicalLayers: routedViaPoint.layers as LayerRef[] | undefined,
              }),
              from_layer: fromLayer,
              to_layer: toLayer,
              subcircuit_id: this.subcircuit_id!,
              pcb_group_id: this.pcb_group_id ?? undefined,
              pcb_panel_id: getOwningPanel(this)?.pcb_panel_id ?? undefined,
              subcircuit_connectivity_map_key: subcircuitConnectivityMapKey,
            }
            if (
              materializedPcbVias.some((materializedPcbVia) =>
                pcbViasSharePhysicalHole(materializedPcbVia, pcbVia),
              )
            ) {
              continue
            }
            materializedPcbVias.push(db.pcb_via.insert(pcbVia))
          }
        }
      }
    }
    return emittedPcbTraceIds
  }

  doInitialSchematicComponentRender() {
    if (this.root?.schematicDisabled) return
    const { db } = this.root!
    const { _parsedProps: props } = this
    const schematic_group = db.schematic_group.insert({
      is_subcircuit: this.isSubcircuit,
      subcircuit_id: this.getSubcircuit().subcircuit_id ?? undefined,
      name: this.name,
      center: this._getGlobalSchematicPositionBeforeLayout(),
      width: 0,
      height: 0,
      schematic_component_ids: [],
      source_group_id: this.source_group_id!,
      show_as_schematic_box: props.showAsSchematicBox ?? false,
    })
    this.schematic_group_id = schematic_group.schematic_group_id

    if (props.showAsSchematicBox) {
      Group_doInitialSchematicBoxComponentRender(this)
    }

    // Apply group placement through transparent schematic sheets.
    for (const child of this.getDescendants()) {
      if (child.getGroup()?.source_group_id !== this.source_group_id) continue
      if ((child as any)._parsedProps?.showAsSchematicBox) continue
      if (child.schematic_component_id) {
        db.schematic_component.update(child.schematic_component_id, {
          schematic_group_id: schematic_group.schematic_group_id,
        })
      }
    }
  }

  _getSchematicLayoutMode(
    layoutChildren = getSchematicLayoutChildren(this.children),
  ): "match-adapt" | "flex" | "grid" | "relative" {
    const props = this._parsedProps as SubcircuitGroupProps
    const schAutoLayoutEnabled = props.schAutoLayoutEnabled ?? false
    if (props.schLayout?.layoutMode === "none") return "relative"
    if (props.schLayout?.layoutMode === "relative") return "relative"
    if (props.schLayout?.matchAdapt) return "match-adapt"
    if (props.schLayout?.flex) return "flex"
    if (props.schLayout?.grid) return "grid"
    if (props.schMatchAdapt) return "match-adapt"
    if (props.schFlex) return "flex"
    if (props.schGrid) return "grid"
    if (props.matchAdapt) return "match-adapt"
    if (props.flex) return "flex"
    if (props.grid) return "grid"
    if (props.relative) return "relative"
    if (props.schRelative) return "relative"
    // If no layout method has been defined, fall back to match-adapt
    // unless any direct layout child defines schX or schY.
    // Schematic primitives (e.g. schematictext) can have explicit coordinates
    // without opting the entire group out of auto layout.
    const anyLayoutChildHasSchCoords = layoutChildren.some((child) => {
      const cProps = child._parsedProps
      const participatesInAutoLayout =
        child.source_component_id !== null || child.source_group_id !== null
      return (
        participatesInAutoLayout &&
        (cProps?.schX !== undefined || cProps?.schY !== undefined)
      )
    })
    const hasManualEdits =
      (props.manualEdits?.schematic_placements?.length ?? 0) > 0

    // For boards, schAutoLayoutEnabled should keep auto layout enabled for
    // unpositioned children even if some siblings have explicit schX/schY.
    // Explicitly positioned children are skipped by matchpack.
    if (schAutoLayoutEnabled && !hasManualEdits) return "match-adapt"

    // Use match-adapt if no explicit positioning is set, even with group
    // children. This allows nested groups to be laid out properly.
    if (!anyLayoutChildHasSchCoords && !hasManualEdits) return "match-adapt"
    return "relative"
  }

  doInitialSchematicLayout(): void {
    // The schematic_components are rendered in our children
    const explicitMode = this._parsedProps.schLayout?.layoutMode
    if (
      this._parsedProps.showAsSchematicBox ||
      explicitMode === "none" ||
      explicitMode === "relative"
    ) {
      this._insertSchematicBorder()
      return
    }

    const layoutChildren = getSchematicLayoutChildren(this.children)
    const hasSections = hasSchematicSections(layoutChildren)
    const mode = this._getSchematicLayoutMode(layoutChildren)
    if (!hasSections && mode === "grid") {
      this._doInitialSchematicLayoutGrid()
    } else if (!hasSections && mode === "flex") {
      this._doInitialSchematicLayoutFlex()
    } else if (
      hasSections ||
      mode === "match-adapt" ||
      this.root!.db.schematic_sheet.list().length > 1
    ) {
      layoutSchematicGroupBySheet(this, layoutChildren)
    }

    this._insertSchematicBorder()
  }

  _doInitialSchematicLayoutMatchAdapt(): void {
    Group_doInitialSchematicLayoutMatchAdapt(this as any)
  }

  _doInitialSchematicLayoutGrid(): void {
    Group_doInitialSchematicLayoutGrid(this)
  }

  _doInitialSchematicLayoutFlex(): void {
    Group_doInitialSchematicLayoutFlex(this as any)
  }

  _getPcbLayoutMode(): "grid" | "flex" | "match-adapt" | "pack" | "none" {
    const props = this._parsedProps as SubcircuitGroupProps
    const rawProps = this.props as any
    if (this._isInflatedFromCircuitJson) return "none"
    if (props.pcbRelative) return "none"
    if (props.pcbLayout?.matchAdapt) return "match-adapt"
    if (props.pcbLayout?.flex) return "flex"
    if (props.pcbLayout?.grid) return "grid"
    if (props.pcbLayout?.pack) return "pack"

    if (props.pcbFlex) return "flex"
    if (props.pcbGrid) return "grid"
    if (props.pcbPack) return "pack"
    if (props.pack) return "pack"
    if (props.matchAdapt) return "match-adapt"

    if (props.flex) return "flex"
    if (props.grid) return "grid"

    // Default to pcbPack when there are multiple direct children without explicit
    // pcb coordinates and no manual edits are present. Relatively positioned
    // components (with pcbX/pcbY) will be excluded from packing, while others
    // will be packed together.
    const groupHasCoords =
      props.pcbX !== undefined ||
      props.pcbY !== undefined ||
      props.pcbLeftEdgeX !== undefined ||
      props.pcbRightEdgeX !== undefined ||
      props.pcbTopEdgeY !== undefined ||
      props.pcbBottomEdgeY !== undefined ||
      rawProps.pcbLeftEdgeX !== undefined ||
      rawProps.pcbRightEdgeX !== undefined ||
      rawProps.pcbTopEdgeY !== undefined ||
      rawProps.pcbBottomEdgeY !== undefined
    const hasManualEdits = (props.manualEdits?.pcb_placements?.length ?? 0) > 0

    const unpositionedDirectChildrenCount = this.children.reduce(
      (count, child) => {
        // Skip net components - they don't have physical PCB components
        if (!child.pcb_component_id && !(child as Group).pcb_group_id) {
          return count
        }

        const childProps = child._parsedProps
        const rawChildProps = child.props as any
        const hasCoords =
          childProps?.pcbX !== undefined ||
          childProps?.pcbY !== undefined ||
          childProps?.pcbLeftEdgeX !== undefined ||
          childProps?.pcbRightEdgeX !== undefined ||
          childProps?.pcbTopEdgeY !== undefined ||
          childProps?.pcbBottomEdgeY !== undefined ||
          rawChildProps?.pcbLeftEdgeX !== undefined ||
          rawChildProps?.pcbRightEdgeX !== undefined ||
          rawChildProps?.pcbTopEdgeY !== undefined ||
          rawChildProps?.pcbBottomEdgeY !== undefined
        return count + (hasCoords ? 0 : 1)
      },
      0,
    )

    if (!hasManualEdits && unpositionedDirectChildrenCount > 1) return "pack"
    return "none"
  }

  doInitialPcbLayout(): void {
    if (this.root?.pcbDisabled) return

    // Position the group itself if pcbX/pcbY are provided
    if (this.pcb_group_id) {
      const { db } = this.root!
      const props = this._parsedProps

      const hasExplicitPcbPosition =
        props.pcbX !== undefined || props.pcbY !== undefined

      if (hasExplicitPcbPosition) {
        const parentGroup = this.parent?.getGroup?.()
        const pcbParentGroupId = parentGroup?.pcb_group_id
          ? db.pcb_group.get(parentGroup.pcb_group_id)?.pcb_group_id
          : undefined

        const positionedRelativeToBoardId = !pcbParentGroupId
          ? (this._getBoard()?.pcb_board_id ?? undefined)
          : undefined

        db.pcb_group.update(this.pcb_group_id, {
          position_mode: "relative_to_group_anchor",
          positioned_relative_to_pcb_group_id: pcbParentGroupId,
          positioned_relative_to_pcb_board_id: positionedRelativeToBoardId,
          display_offset_x: formatPcbDisplayOffset(props.pcbX),
          display_offset_y: formatPcbDisplayOffset(props.pcbY),
        })
      }
    }

    const pcbLayoutMode = this._getPcbLayoutMode()

    if (pcbLayoutMode === "grid") {
      this._doInitialPcbLayoutGrid()
    } else if (pcbLayoutMode === "pack") {
      this._doInitialPcbLayoutPack()
    } else if (pcbLayoutMode === "flex") {
      this._doInitialPcbLayoutFlex()
    }
  }

  _doInitialPcbLayoutGrid(): void {
    Group_doInitialPcbLayoutGrid(this)
  }

  _doInitialPcbLayoutPack(): void {
    Group_doInitialPcbLayoutPack(this as any)
  }

  _doInitialPcbLayoutFlex(): void {
    Group_doInitialPcbLayoutFlex(this as any)
  }

  _insertSchematicBorder() {
    if (this.root?.schematicDisabled) return
    const { db } = this.root!
    const props = this._parsedProps as SubcircuitGroupProps

    if (!props.border) return

    let width: number | undefined =
      typeof props.schWidth === "number" ? props.schWidth : undefined
    let height: number | undefined =
      typeof props.schHeight === "number" ? props.schHeight : undefined

    const paddingGeneral =
      typeof props.schPadding === "number" ? props.schPadding : 0
    const paddingLeft =
      typeof props.schPaddingLeft === "number"
        ? props.schPaddingLeft
        : paddingGeneral
    const paddingRight =
      typeof props.schPaddingRight === "number"
        ? props.schPaddingRight
        : paddingGeneral
    const paddingTop =
      typeof props.schPaddingTop === "number"
        ? props.schPaddingTop
        : paddingGeneral
    const paddingBottom =
      typeof props.schPaddingBottom === "number"
        ? props.schPaddingBottom
        : paddingGeneral

    const schematicGroup = this.schematic_group_id
      ? db.schematic_group.get(this.schematic_group_id)
      : null
    if (schematicGroup) {
      if (width === undefined && typeof schematicGroup.width === "number") {
        width = schematicGroup.width
      }
      if (height === undefined && typeof schematicGroup.height === "number") {
        height = schematicGroup.height
      }
    }

    if (width === undefined || height === undefined) return

    const center =
      schematicGroup?.center ?? this._getGlobalSchematicPositionBeforeLayout()

    const left = center.x - width / 2 - paddingLeft
    const bottom = center.y - height / 2 - paddingBottom

    const finalWidth = width + paddingLeft + paddingRight
    const finalHeight = height + paddingTop + paddingBottom

    db.schematic_box.insert({
      width: finalWidth,
      height: finalHeight,
      x: left,
      y: bottom,
      is_dashed: props.border?.dashed ?? false,
    })
  }

  _determineSideFromPosition(
    port: SchematicPort,
    component: SchematicComponent,
  ): "left" | "right" | "top" | "bottom" {
    if (!port.center || !component.center) return "left"

    const dx = port.center.x - component.center.x
    const dy = port.center.y - component.center.y

    if (Math.abs(dx) > Math.abs(dy)) {
      return dx > 0 ? "right" : "left"
    }
    return dy > 0 ? "bottom" : "top"
  }

  _calculateSchematicBounds(
    boxes: Array<{ centerX: number; centerY: number }>,
  ): {
    minX: number
    maxX: number
    minY: number
    maxY: number
  } {
    if (boxes.length === 0) {
      return { minX: 0, maxX: 0, minY: 0, maxY: 0 }
    }

    let minX = Infinity
    let maxX = -Infinity
    let minY = Infinity
    let maxY = -Infinity

    for (const box of boxes) {
      minX = Math.min(minX, box.centerX)
      maxX = Math.max(maxX, box.centerX)
      minY = Math.min(minY, box.centerY)
      maxY = Math.max(maxY, box.centerY)
    }

    // Add some padding
    const padding = 2
    return {
      minX: minX - padding,
      maxX: maxX + padding,
      minY: minY - padding,
      maxY: maxY + padding,
    }
  }

  _getAutorouterConfig(): AutorouterConfig {
    const autorouter =
      this._parsedProps.autorouter || this.getInheritedProperty("autorouter")
    return getPresetAutoroutingConfig(autorouter, this.root?.platform)
  }

  _isLegacyAutorouterDisabled(): boolean {
    return getDisabledLegacyAutorouterPreset(this) !== null
  }

  _isLaserPrefabAutorouter(
    autorouterConfig: AutorouterConfig = this._getAutorouterConfig(),
  ): boolean {
    const autorouterProp = this.props.autorouter
    const normalize = (value?: string) => value?.replace(/-/g, "_") ?? value
    if (autorouterConfig.preset === "laser_prefab") return true
    if (typeof autorouterProp === "string") {
      return normalize(autorouterProp) === "laser_prefab"
    }
    if (typeof autorouterProp === "object" && autorouterProp) {
      return normalize(autorouterProp.preset) === "laser_prefab"
    }
    return false
  }

  _isAutoJumperAutorouter(
    autorouterConfig: AutorouterConfig = this._getAutorouterConfig(),
  ): boolean {
    const autorouterProp = this.props.autorouter
    const normalize = (value?: string) => value?.replace(/-/g, "_") ?? value
    if (autorouterConfig.preset === "auto_jumper") return true
    if (typeof autorouterProp === "string") {
      return normalize(autorouterProp) === "auto_jumper"
    }
    if (typeof autorouterProp === "object" && autorouterProp) {
      return normalize(autorouterProp.preset) === "auto_jumper"
    }
    return false
  }

  _getSubcircuitLayerCount(): number {
    const layers = this.getInheritedProperty("layers")
    return typeof layers === "number" ? layers : 2
  }
  /**
   * Trace-by-trace autorouting is where each trace routes itself in a well-known
   * order. It's the most deterministic way to autoroute, because a new trace
   * is generally ordered last.
   *
   * This method will return false if using an external service for autorouting
   * or if using a "fullview" or "rip and replace" autorouting mode
   */
  _shouldUseTraceByTraceRouting(): boolean {
    if (getDisabledLegacyGroupAutorouterPreset(this)) return false
    // Inherit from parent if not set by props
    const autorouter = this._getAutorouterConfig()
    return autorouter.groupMode === "sequential-trace"
  }

  /** Stores phase skew after routing and trace teardrops are complete. */
  doInitialPcbDifferentialPairPhaseSkewRender(): void {
    const { root } = this
    if (!root || root.pcbDisabled || this.getTopLevelRenderable() !== this)
      return
    storePcbDifferentialPairPhaseSkew(root.db)
  }

  /** Recomputes stored phase skew when the routing phases run again. */
  updatePcbDifferentialPairPhaseSkewRender(): void {
    this.doInitialPcbDifferentialPairPhaseSkewRender()
  }

  doInitialPcbDesignRuleChecks() {
    if (this.root?.pcbDisabled) return
    if (this._isLegacyAutorouterDisabled()) return
    if (
      this.root?.pcbRoutingDisabled ||
      this.getInheritedProperty("routingDisabled")
    )
      return
    const { db } = this.root!

    if (this.isSubcircuit) {
      const immediateChildrenByName = new Map<string, PrimitiveComponent[]>()

      for (const child of this.children) {
        // Nested subcircuits are scoped independently. All other immediate
        // children must have unique names unless same-named traces resolve to
        // the same underlying connectivity key.
        if ((child as any).isSubcircuit) continue

        if (child._parsedProps.name) {
          const components =
            immediateChildrenByName.get(child._parsedProps.name) || []
          components.push(child)
          immediateChildrenByName.set(child._parsedProps.name, components)
        }
      }

      for (const [name, components] of immediateChildrenByName.entries()) {
        if (components.length <= 1) continue

        // A public terminal may deliberately export a same-named local net.
        // Require one of each and actual electrical connectivity, so unrelated
        // objects and duplicate ports still receive the usual name error.
        const publicPort = components.find((child) => child instanceof Port)
        const localNet = components.find((child) => child instanceof Net)
        if (
          components.length === 2 &&
          publicPort instanceof Port &&
          localNet instanceof Net &&
          publicPort._getSubcircuitConnectivityKey() &&
          publicPort._getSubcircuitConnectivityKey() ===
            localNet.subcircuit_connectivity_map_key
        )
          continue

        const sameNamedTraces = components.filter(
          (child): child is Trace => child instanceof Trace,
        )
        const duplicateNameIsOnlyTraces =
          sameNamedTraces.length === components.length
        const mutuallyConnectedTraceKeys = sameNamedTraces.map(
          (trace) => trace.subcircuit_connectivity_map_key,
        )
        const sameNamedTracesAreMutuallyConnected =
          duplicateNameIsOnlyTraces &&
          mutuallyConnectedTraceKeys.every(Boolean) &&
          new Set(mutuallyConnectedTraceKeys).size === 1

        if (
          !duplicateNameIsOnlyTraces ||
          !sameNamedTracesAreMutuallyConnected
        ) {
          const displaySubcircuitName = this.name || "unnamed"
          const message = duplicateNameIsOnlyTraces
            ? `Trace "${name}" in subcircuit "${displaySubcircuitName}" shares a name with another trace, but the traces are not mutually connected. Same-named traces must have the same subcircuit connectivity map key.`
            : `Multiple immediate children found with name "${name}" in subcircuit "${displaySubcircuitName}". Names must be unique.`

          db.pcb_trace_error.insert({
            error_type: "pcb_trace_error",
            message,
            source_trace_id: "",
            pcb_trace_id: "",
            pcb_component_ids: components
              .map((c) => c.pcb_component_id!)
              .filter(Boolean),
            pcb_port_ids: [],
          })
        }
      }
    }

    Group_doInitialStandaloneSubcircuitPcbDesignRuleChecks(this)
  }

  doInitialSchematicLabelNetsWithConflictingNames() {
    if (this.root?.schematicDisabled) return
    // Number networks once for the whole circuit, after every group's labels
    // exist, rather than independently numbering sibling subcircuits.
    if (this.getTopLevelRenderable() !== this) return
    assignSchematicNetLabelSuperscripts(this.root!.db)
  }

  updateSchematicLabelNetsWithConflictingNames() {
    this.doInitialSchematicLabelNetsWithConflictingNames()
  }

  doInitialSchematicReplaceNetLabelsWithSymbols() {
    if (this.root?.schematicDisabled) return
    if (!this.isSubcircuit) return
    const { db } = this.root!

    // TODO remove when circuit-json-util supports subtree properly
    // const subtree = db.subtree({ subcircuit_id: this.subcircuit_id! })
    const subtree = db

    for (const nl of subtree.schematic_net_label.list()) {
      const net = subtree.source_net.get(nl.source_net_id)
      const text = nl.text || net?.name || ""

      const isGroundNet = net?.is_ground || GROUND_NET_REGEX.test(text)
      const isPowerNet = net?.is_power || POWER_NET_REGEX.test(text)

      if (nl.anchor_side === "top" && isGroundNet) {
        subtree.schematic_net_label.update(nl.schematic_net_label_id, {
          symbol_name: "rail_down",
        })
        continue
      }

      if (nl.anchor_side === "bottom" && isPowerNet) {
        subtree.schematic_net_label.update(nl.schematic_net_label_id, {
          symbol_name: "rail_up",
        })
      }
    }
  }

  doInitialSimulationSpiceEngineRender() {
    Group_doInitialSimulationSpiceEngineRender(this)
  }

  /**
   * Override anchor alignment to handle group-specific logic
   */
  doInitialPcbComponentAnchorAlignment(): void {
    Group_doInitialPcbComponentAnchorAlignment(this)
  }

  updatePcbComponentAnchorAlignment(): void {
    this.doInitialPcbComponentAnchorAlignment()
  }

  doInitialPcbCalcPlacementResolution(): void {
    Group_doInitialPcbCalcPlacementResolution(this)
  }

  updatePcbCalcPlacementResolution(): void {
    this.doInitialPcbCalcPlacementResolution()
  }

  /**
   * Get the minimum flex container size for this group on PCB
   */
  _getMinimumFlexContainerSize() {
    return super._getMinimumFlexContainerSize()
  }

  /**
   * Reposition this group on the PCB to the specified coordinates
   */
  _repositionOnPcb(position: { x: number; y: number }) {
    return super._repositionOnPcb(position)
  }
}
