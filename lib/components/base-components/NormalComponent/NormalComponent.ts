import { formatPcbDisplayOffset } from "lib/utils/format-pcb-display-offset"
import { NormalComponent_doInitialSourcePinSpecificationChecks } from "./NormalComponent_doInitialSourcePinSpecificationChecks"
import {
  getNumericPinLabels,
  isPhysicalPinName,
  resolvePinLabels,
  type ResolvedPinLabel,
} from "lib/utils/schematic/resolvePinLabels"
import { resolveManufacturerPartNumber } from "@tscircuit/props"
import { composeCadModelRotation } from "lib/utils/cad/compose-cad-model-rotation"
import { getFoldedCadComponentPlacement } from "lib/utils/cad/get-folded-cad-component-placement"
import { fp } from "@tscircuit/footprinter"
import { normalizeDegrees } from "@tscircuit/math-utils"
import type {
  CadModelGlb,
  CadModelGltf,
  CadModelJscad,
  CadModelObj,
  CadModelProp,
  CadModelStep,
  CadModelStl,
  CadModelWrl,
  FootprintInsertionDirection,
  SchematicPortArrangement,
  SpiceModelElement,
  SupplierPartNumbers,
} from "@tscircuit/props"
import {
  type AnyCircuitElement,
  type LayerRef,
  type PcbComponent,
  type SourcePort,
  distance,
  pcb_component_invalid_layer_error,
  pcb_manual_edit_conflict_warning,
  point3,
  rotation,
  source_component_misconfigured_error,
  source_part_not_found_warning,
} from "circuit-json"
import Debug from "debug"
import { Trace } from "lib/components/primitive-components/Trace/Trace"
import {
  type ReactSubtree,
  createInstanceFromReactElement,
} from "lib/fiber/create-instance-from-react-element"
import { underscorifyPinStyles } from "lib/soup/underscorifyPinStyles"
import { underscorifyPortArrangement } from "lib/soup/underscorifyPortArrangement"
import { getBoundsForSchematic } from "lib/utils/autorouting/getBoundsForSchematic"
import { createNetsFromProps } from "lib/utils/components/createNetsFromProps"
import { createComponentsFromCircuitJson } from "lib/utils/createComponentsFromCircuitJson"
import { filterPinLabels } from "lib/utils/filterPinLabels"
import { getBoundsOfPcbComponents } from "lib/utils/get-bounds-of-pcb-components"
import {
  getPinNumberFromLabels,
  getPortFromHints,
} from "lib/utils/getPortFromHints"
import {
  isFootprintFlipped,
  transformFootprintInsertionDirection,
  transformFootprintInsertionDirectionVector,
} from "lib/utils/pcb/transform-footprint-insertion-direction"
import {
  type PortArrangement,
  type SchematicBoxDimensions,
  getAllDimensionsForSchematicBox,
  isExplicitPinMappingArrangement,
} from "lib/utils/schematic/getAllDimensionsForSchematicBox"
import { getNumericSchPinStyle } from "lib/utils/schematic/getNumericSchPinStyle"
import { getPinNumberFromPinLabelsKey } from "lib/utils/schematic/getPinNumberFromPinLabelsKey"
import { getPinsFromPortArrangement } from "lib/utils/schematic/getSizeOfSidesFromPortArrangement"
import { isCircuitJsonSymbol } from "lib/utils/schematic/isCircuitJsonSymbol"
import { normalizeSchematicSymbolCircuitJson } from "lib/utils/schematic/normalizeSchematicSymbolCircuitJson"
import { parsePinNumberFromLabelsOrThrow } from "lib/utils/schematic/parsePinNumberFromLabelsOrThrow"
import { selectSymbolCircuitJson } from "lib/utils/schematic/selectSymbolCircuitJson"
import {
  type ReactElement,
  isValidElement as isReactElement,
  isValidElement,
} from "react"
import { type SchSymbol, symbols } from "schematic-symbols"
import { decomposeTSR } from "transformation-matrix"
import { ZodType, z } from "zod"
import { InvalidProps } from "../../../errors/InvalidProps"
import { CadAssembly } from "../../primitive-components/CadAssembly"
import { CadModel } from "../../primitive-components/CadModel"
import { Footprint } from "../../primitive-components/Footprint"
import { Port } from "../../primitive-components/Port"
import { SymbolComponent } from "../../primitive-components/Symbol"
import { PrimitiveComponent } from "../PrimitiveComponent"
import type { INormalComponent } from "./INormalComponent"
import { NormalComponent__getMinimumFlexContainerSize } from "./NormalComponent__getMinimumFlexContainerSize"
import { NormalComponent__repositionOnPcb } from "./NormalComponent__repositionOnPcb"
import { NormalComponent_addInternalConnectionFabricationNotes } from "./NormalComponent_addInternalConnectionFabricationNotes"
import {
  NormalComponent_doInitialCheckRefDesConvention,
  getDefaultExpectedRefDesPrefixesForFtype,
} from "./NormalComponent_doInitialCheckRefDesConvention"
import {
  NormalComponent_doInitialPartOrientationAnalysis,
  NormalComponent_updatePartOrientationAnalysis,
} from "./NormalComponent_doInitialPartOrientationAnalysis"
import { NormalComponent_doInitialPcbComponentAnchorAlignment } from "./NormalComponent_doInitialPcbComponentAnchorAlignment"
import { NormalComponent_doInitialPcbFootprintStringRender } from "./NormalComponent_doInitialPcbFootprintStringRender"
import { NormalComponent_doInitialResolveFootprintPinLabels } from "./NormalComponent_doInitialResolveFootprintPinLabels"
import { NormalComponent_doInitialSchematicComponentRender } from "./NormalComponent_doInitialSchematicComponentRender"
import { NormalComponent_doInitialSilkscreenOverlapAdjustment } from "./NormalComponent_doInitialSilkscreenOverlapAdjustment"
import { NormalComponent_doInitialSourceDesignRuleChecks } from "./NormalComponent_doInitialSourceDesignRuleChecks"
import { NormalComponent_doInitialMissingManufacturerPartNumberWarning } from "./NormalComponent_doInitialMissingManufacturerPartNumberWarning"
import { NormalComponent_doInitialComponentAvailabilityWarning } from "./NormalComponent_doInitialComponentAvailabilityWarning"
import { NormalComponent_doInitialSupplierFootprintMismatchWarning } from "./NormalComponent_doInitialSupplierFootprintMismatchWarning"
import { canMergePortDefinitions } from "./utils/canMergePortDefinitions"
import { getPrimaryPortsFromPortHintGroups } from "./utils/getPrimaryPortsFromPortHintGroups"
import { inferInternallyConnectedPinNamesFromPorts } from "./utils/inferInternallyConnectedPinNamesFromPorts"
import { isBlobUrl } from "./utils/isBlobUrl"
import { isHttpUrl } from "./utils/isHttpUrl"
import { isStaticAssetPath } from "./utils/isStaticAssetPath"
import { parseLibraryFootprintRef } from "./utils/parseLibraryFootprintRef"

const debug = Debug("tscircuit:core")

const rotation3 = z.object({
  x: rotation,
  y: rotation,
  z: rotation,
})

export type PortMap<T extends string> = {
  [K in T]: Port
}

/**
 * A NormalComponent is the base class for most components that a user will
 * interact with. It has the ability to set a footprint and discover ports.
 *
 * When you're extending a NormalComponent, you almost always want to override
 * initPorts() to create ports for the component.
 *
 * class Led extends NormalComponent<typeof resistorProps> {
 *   pin1: Port = this.portMap.pin1
 *   pin2: Port = this.portMap.pin2
 *
 *   initPorts() {
 *     this.add(new Port({ pinNumber: 1, aliases: ["anode", "pos"] }))
 *     this.add(new Port({ pinNumber: 2, aliases: ["cathode", "neg"] }))
 *   }
 * }
 */

export class NormalComponent<
    ZodProps extends z.ZodType = any,
    PortNames extends string = never,
  >
  extends PrimitiveComponent<ZodProps>
  implements INormalComponent
{
  schematicBoxDimensions: SchematicBoxDimensions | null = null
  reactSubtrees: Array<ReactSubtree> = []
  _impliedFootprint?: string | undefined
  _resolvedPcbCalcOffsetX: number | undefined
  _resolvedPcbCalcOffsetY: number | undefined

  isPrimitiveContainer = true
  _isNormalComponent = true

  _getIsSmt(): boolean {
    if (this._parsedProps.isSmt !== undefined) return this._parsedProps.isSmt
    return this.selectAll("smtpad").some(
      (pad) => pad.getPrimitiveContainer() === this,
    )
  }

  // Mapping from camelCase attribute names to their lowercase equivalents
  // This is used by the CSS selector adapter for fast attribute lookups
  // Reverse mapping from lowercase to camelCase for O(1) lookups
  _attributeLowerToCamelNameMap = {
    _isnormalcomponent: "_isNormalComponent",
  }

  _asyncSupplierPartNumbers?: SupplierPartNumbers
  _asyncFootprintCadModel?: CadModelProp
  /** Electrical attributes from imported ports; user props remain authoritative. */
  _importedSourcePorts: SourcePort[] = []
  _importedInternallyConnectedPinNames?: string[][]
  /** Optional datasheet facts fetched solely for source-level validation. */
  _fetchedSourcePortsForPinAttributes: SourcePort[] = []
  _fetchedInternallyConnectedPinNames?: string[][]
  _hasStartedPinAttributesFetch = false
  _isCadModelChild?: boolean
  _inferredInternallyConnectedPinNames: string[][] = []
  pcb_missing_footprint_error_id?: string
  _hasStartedFootprintUrlLoad = false
  _hasStartedPartOrientationAnalysis = false
  _asyncSupplierPin1LocationMap?: import("circuit-json").SupplierPin1LocationMap
  _hasStartedSupplierFootprintMismatchWarningCheck = false
  _hasInflatedCircuitJsonSymbol = false
  private _invalidFootprintPropMessages: string[] = []
  private _emptyConnectionTargetPins: string[] = []

  _invalidPinLabelMessages: string[] = []
  _impliedFootprintPinLabels?: Record<string, string | string[]>

  /**
   * Set to true to enable automatic silkscreen text adjustment when it overlaps with other components
   */
  _adjustSilkscreenTextAutomatically = false

  /**
   * Override this property for component defaults
   */
  get defaultInternallyConnectedPinNames(): string[][] {
    return []
  }

  get internallyConnectedPinNames(): string[][] {
    const rawPins =
      this._parsedProps.internallyConnectedPins ??
      this._importedInternallyConnectedPinNames ??
      this.defaultInternallyConnectedPinNames
    return [...rawPins, ...this._inferredInternallyConnectedPinNames].map(
      (pinGroup: (string | number)[]) =>
        pinGroup.map((pin: string | number) =>
          typeof pin === "number" ? `pin${pin}` : pin,
        ),
    )
  }

  constructor(props: z.input<ZodProps>) {
    const filteredProps = { ...props }
    let invalidPinLabelsMessages: string[] = []

    // Apply invalid pin label filtering for object-based pinLabels only
    // Array-based pinLabels (used by PinHeader) are left unfiltered
    if (filteredProps.pinLabels && !Array.isArray(filteredProps.pinLabels)) {
      const { validPinLabels, invalidPinLabelsMessages: messages } =
        filterPinLabels(filteredProps.pinLabels)
      filteredProps.pinLabels = validPinLabels
      invalidPinLabelsMessages = messages
    }

    super(filteredProps)

    if (filteredProps.pinLabels && !Array.isArray(filteredProps.pinLabels)) {
      const invalidPinKey = Object.keys(filteredProps.pinLabels).find(
        (pinKey) =>
          getPinNumberFromPinLabelsKey(pinKey) === null &&
          !isPhysicalPinName(pinKey),
      )

      if (invalidPinKey) {
        throw new InvalidProps(this.lowercaseComponentName, this.props, {
          _errors: [],
          pinLabels: {
            _errors: [
              `Invalid pinLabels key "${invalidPinKey}". Expected "pin\${number}" (e.g. pin1, pin2) or a physical ball name (e.g. A1).`,
            ],
          },
        } as any)
      }
    }

    this._invalidPinLabelMessages = invalidPinLabelsMessages
    this._addChildrenFromStringFootprint()
    this._addChildrenFromCircuitJsonSymbol()
    this.initPorts()
  }

  doInitialSourceNameDuplicateComponentRemoval(): void {
    // Early return if component has no explicit name (auto-assigned names don't conflict)
    if (!this.name) return

    const root = this.root!

    const nameMap = this.getSubcircuit().getNormalComponentNameMap?.()
    const componentsWithSameName = nameMap?.get(this.props.name) ?? []

    // Check if any of these components have already been processed (initialized this phase)
    const conflictingComponents = componentsWithSameName.filter(
      (component: NormalComponent) =>
        component !== this &&
        component.renderPhaseStates.SourceNameDuplicateComponentRemoval
          .initialized,
    )

    if (conflictingComponents.length > 0) {
      // Create naming conflict error
      const pcbPosition = this._getGlobalPcbPositionBeforeLayout()
      const schematicPosition = this._getGlobalSchematicPositionBeforeLayout()

      root.db.source_failed_to_create_component_error.insert({
        component_name: this.name,
        error_type: "source_failed_to_create_component_error",
        message: `Cannot create component "${this.name}": A component with the same name already exists`,
        pcb_center: pcbPosition,
        schematic_center: schematicPosition,
      })

      // Mark component for removal to prevent downstream issues
      this.shouldBeRemoved = true
      // Remove all children to prevent them from trying to attach to a non-existent parent
      const childrenToRemove = [...this.children]
      for (const child of childrenToRemove) {
        this.remove(child)
      }
    }
  }

  /**
   * Override this method for better control over the auto-discovery of ports.
   *
   * If you override this method just do something like:
   * initPorts() {
   *   this.add(new Port({ pinNumber: 1, aliases: ["anode", "pos"] }))
   *   this.add(new Port({ pinNumber: 2, aliases: ["cathode", "neg"] }))
   * }
   *
   * By default, we'll pull the ports from the first place we find them:
   * 1. `config.schematicSymbolName`
   * 2. `props.footprint`
   *
   */
  initPorts(
    opts: {
      additionalAliases?: Record<`pin${number}`, string[]>
      implicitPinLabels?: Record<string, string[]>
      pinCount?: number
      ignoreSymbolPorts?: boolean
    } = {},
  ) {
    // React symbol ports are added during ReactSubtreesRender. Wait for them so
    // pinLabels and footprint inference can reuse those ports instead of
    // creating a duplicate set during construction.
    const hasPendingReactSymbol =
      isValidElement(this.props.symbol) &&
      !this.children.some((child) => child.componentName === "Symbol")
    if (hasPendingReactSymbol) return

    this._inferredInternallyConnectedPinNames = []
    const { config } = this
    const portsToCreate: Port[] = []
    const pinLabels = this._resolvePinLabels() ?? opts.implicitPinLabels
    const propsPinLabels = this._parsedProps.pinLabels
    const pinLabelsFromProps =
      propsPinLabels && Array.isArray(propsPinLabels)
        ? Object.fromEntries(
            propsPinLabels.map((label, index) => [`pin${index + 1}`, label]),
          )
        : propsPinLabels
          ? getNumericPinLabels(propsPinLabels)
          : undefined
    const existingChildPorts = this._getAllPortsFromChildren()
    const hasCustomSymbolPorts = existingChildPorts.some(
      (port) => port._getSymbolAncestor() !== null,
    )
    const hasExistingOrQueuedPortWithPinNumber = (pinNumber: number) =>
      existingChildPorts.some((p) => p._parsedProps.pinNumber === pinNumber) ||
      portsToCreate.some((p) => p._parsedProps.pinNumber === pinNumber)

    // Handle schPortArrangement
    const schPortArrangement = this._getSchematicPortArrangement()
    if (schPortArrangement && !pinLabels) {
      for (const side in schPortArrangement) {
        const pins = (schPortArrangement as any)[side].pins
        if (Array.isArray(pins)) {
          for (const pinNumberOrLabel of pins) {
            const pinNumber = parsePinNumberFromLabelsOrThrow(
              pinNumberOrLabel,
              pinLabels,
            )

            if (hasExistingOrQueuedPortWithPinNumber(pinNumber)) continue

            portsToCreate.push(
              new Port(
                {
                  pinNumber,
                  aliases: opts.additionalAliases?.[`pin${pinNumber}`] ?? [],
                },
                {
                  originDescription: `schPortArrangement:${side}`,
                },
              ),
            )
          }
        }
      }
      // Takes care of the case where the user only specifies the size of the
      // sides, and not the pins
      const sides = ["left", "right", "top", "bottom"]
      let pinNum = 1
      for (const side of sides) {
        const size = (schPortArrangement as any)[`${side}Size`]
        for (let i = 0; i < size; i++) {
          const nextPinNumber = pinNum++
          if (hasExistingOrQueuedPortWithPinNumber(nextPinNumber)) continue

          portsToCreate.push(
            new Port(
              {
                pinNumber: nextPinNumber,
                aliases: opts.additionalAliases?.[`pin${nextPinNumber}`] ?? [],
              },
              {
                originDescription: `schPortArrangement:${side}`,
              },
            ),
          )
        }
      }
    }

    if (pinLabels) {
      for (const [pinKey, label] of Object.entries(pinLabels)) {
        const pinNumber = getPinNumberFromPinLabelsKey(pinKey)
        if (pinNumber === null) {
          throw new Error(
            `Invalid pinLabels key "${pinKey}". Expected "pin\${number}" (e.g. pin1, pin2) or a physical ball name (e.g. A1).`,
          )
        }
        let existingPort =
          existingChildPorts.find(
            (p) => p._parsedProps.pinNumber === pinNumber,
          ) ?? portsToCreate.find((p) => p._parsedProps.pinNumber === pinNumber)
        const labelList = Array.isArray(label) ? label : [label]
        const propLabel = pinLabelsFromProps?.[pinKey]
        const hasPropLabel = propLabel !== undefined
        const physicalPinName = this._getPhysicalPinName(pinNumber)
        const primaryLabel =
          physicalPinName ?? (hasPropLabel ? labelList[0] : `pin${pinNumber}`)
        const otherLabels = physicalPinName
          ? labelList
          : hasPropLabel
            ? labelList.slice(1)
            : labelList

        if (!existingPort) {
          existingPort = new Port(
            {
              pinNumber,
              name: primaryLabel,
              aliases: [
                ...(hasPropLabel
                  ? []
                  : (opts.additionalAliases?.[`pin${pinNumber}`] ?? [])),
                ...otherLabels,
                ...(hasPropLabel
                  ? (opts.additionalAliases?.[`pin${pinNumber}`] ?? [])
                  : []),
              ],
            },
            {
              originDescription: `pinLabels:pin${pinNumber}`,
            },
          )
          portsToCreate.push(existingPort)
        } else {
          existingPort.externallyAddedAliases.push(primaryLabel, ...otherLabels)
        }
        existingPort.physicalPinName = physicalPinName
      }
    }

    if (config.schematicSymbolName && !opts.ignoreSymbolPorts) {
      const sym = symbols[this._getSchematicSymbolNameOrThrow()]
      if (!sym) return

      const hasSymbolPortAliases = sym.ports.some((port) =>
        port.labels.some((label) => !/^(?:pin)?\d+$/.test(label)),
      )
      if (hasSymbolPortAliases && pinLabels) {
        for (
          let pinNumber = 1;
          pinNumber <= (opts.pinCount ?? 0);
          pinNumber++
        ) {
          if (!hasExistingOrQueuedPortWithPinNumber(pinNumber)) {
            portsToCreate.push(new Port({ pinNumber }))
          }
        }
      }

      // Symbol terminal numbers describe the drawing, not necessarily the
      // physical package. Resolve semantic aliases before falling back to numbers.
      const availablePorts = [
        ...this._getAllPortsFromChildren(),
        ...portsToCreate,
      ]
      const symbolPortMatches = new Map<SchSymbol["ports"][number], Port>()
      for (const symPort of sym.ports) {
        const aliases = symPort.labels.filter(
          (label) => !/^(?:pin)?\d+$/.test(label),
        )
        const matches = availablePorts.filter((port) =>
          port.getNameAndAliases().some((alias) => aliases.includes(alias)),
        )
        if (matches.length === 1) symbolPortMatches.set(symPort, matches[0]!)
      }

      for (const symPort of sym.ports) {
        const pinNumber = getPinNumberFromLabels(symPort.labels)
        if (!pinNumber) continue

        const unmatchedPorts = availablePorts.filter(
          (port) => ![...symbolPortMatches.values()].includes(port),
        )
        const existingPort =
          symbolPortMatches.get(symPort) ??
          unmatchedPorts.find(
            (port) => port._parsedProps.pinNumber === Number(pinNumber),
          ) ??
          (hasSymbolPortAliases &&
          sym.ports.length - symbolPortMatches.size === 1 &&
          unmatchedPorts.length === 1
            ? unmatchedPorts[0]
            : undefined)

        if (existingPort) {
          symbolPortMatches.set(symPort, existingPort)
          existingPort.schematicSymbolPortDef = symPort
        } else {
          // Keep the built-in layout for matching ports, but do not add
          // terminals absent from a custom symbol that declares its own ports.
          if (hasCustomSymbolPorts) continue
          const port = getPortFromHints(
            symPort.labels.concat(
              opts.additionalAliases?.[`pin${pinNumber}`] ?? [],
            ),
          )

          if (port) {
            port.originDescription = `schematicSymbol:labels[0]:${symPort.labels[0]}`
            port.schematicSymbolPortDef = symPort
            portsToCreate.push(port)
          }
        }
      }

      this.addAll(portsToCreate)
    }

    // Merge footprint ports with symbol ports; separated copper clusters still
    // need their own internally connected physical ports.
    const portsFromFootprint = this.getPortsFromFootprint({
      ...opts,
      allowImplicitPinNumbers: !pinLabelsFromProps,
      collectInferredInternallyConnectedPins: true,
    })
    const existingPorts = this._getAllPortsFromChildren()
    for (const port of portsFromFootprint) {
      if (!port._isPrimaryPort) {
        portsToCreate.push(port)
        continue
      }

      const matchingPort =
        existingPorts.find((p) => canMergePortDefinitions(p, port)) ??
        portsToCreate.find((p) => canMergePortDefinitions(p, port))

      if (matchingPort) {
        const mergedAliases = port
          .getNameAndAliases()
          .filter((alias) => !matchingPort.getNameAndAliases().includes(alias))
        matchingPort.externallyAddedAliases.push(...mergedAliases)
      } else if (!schPortArrangement) {
        portsToCreate.push(port)
      }
    }

    // Add ports that we know must exist because we know the pin count and
    // missing pin numbers, and they are inside the pins array of the
    // schPortArrangement
    const requiredPinCount = opts.pinCount ?? this._getPrimaryPinCount() ?? 0
    for (let pn = 1; pn <= requiredPinCount; pn++) {
      if (hasExistingOrQueuedPortWithPinNumber(pn)) continue
      if (
        !schPortArrangement &&
        pinLabelsFromProps &&
        !Array.isArray(propsPinLabels) &&
        !pinLabelsFromProps[`pin${pn}`]
      ) {
        continue
      }
      if (!schPortArrangement) {
        portsToCreate.push(
          new Port({
            pinNumber: pn,
            aliases: opts.additionalAliases?.[`pin${pn}`] ?? [],
          }),
        )
        continue
      }
      let explicitlyListedPinNumbersInSchPortArrangement =
        getPinsFromPortArrangement(schPortArrangement).map((pn) =>
          parsePinNumberFromLabelsOrThrow(pn, pinLabels),
        )

      if (
        [
          "leftSize",
          "rightSize",
          "topSize",
          "bottomSize",
          "leftPinCount",
          "rightPinCount",
          "topPinCount",
          "bottomPinCount",
        ].some((key) => key in schPortArrangement)
      ) {
        explicitlyListedPinNumbersInSchPortArrangement = Array.from(
          { length: this._getPrimaryPinCount() },
          (_, i) => i + 1,
        )
      }

      if (!explicitlyListedPinNumbersInSchPortArrangement.includes(pn)) {
        continue
      }

      portsToCreate.push(
        new Port(
          {
            pinNumber: pn,
            aliases: opts.additionalAliases?.[`pin${pn}`] ?? [],
          },
          {
            originDescription: `notOtherwiseAddedButDeducedFromPinCount:${pn}`,
          },
        ),
      )
    }

    inferInternallyConnectedPinNamesFromPorts(
      Array.from(
        new Set(
          [...this._getAllPortsFromChildren(), ...portsToCreate].filter(
            (port) => !port.physicalPinName,
          ),
        ),
      ),
      this._inferredInternallyConnectedPinNames,
    )

    // If no ports were created, don't throw an error
    if (portsToCreate.length > 0) {
      this.addAll(portsToCreate)
    }
  }

  _resolvePinLabels(): Record<string, string | string[]> | undefined {
    const pinLabels = this._parsedProps.pinLabels
    const parsedPinLabels =
      pinLabels && Array.isArray(pinLabels)
        ? Object.fromEntries(
            pinLabels.map((label, index) => [`pin${index + 1}`, label]),
          )
        : pinLabels
          ? getNumericPinLabels(pinLabels)
          : undefined
    const resolvedPinLabels = {
      ...(this._impliedFootprintPinLabels ?? {}),
      ...(parsedPinLabels ?? {}),
    }
    if (Object.keys(resolvedPinLabels).length === 0) return undefined
    return resolvedPinLabels
  }

  private _resolvedPackagePins?: ResolvedPinLabel[]

  /** Physical package name, separate from the internal schematic ordinal. */
  _getPhysicalPinName(pinNumber: number): string | undefined {
    const pinLabels = this._parsedProps?.pinLabels ?? this.props.pinLabels
    if (!pinLabels || Array.isArray(pinLabels)) return undefined
    this._resolvedPackagePins ??= resolvePinLabels(pinLabels)
    return this._resolvedPackagePins.find((pin) => pin.pinNumber === pinNumber)
      ?.physicalPinName
  }

  _getImpliedFootprintString(): string | null {
    return null
  }

  // Override to choose the effective footprint without rewriting user props.
  resolveFootprint() {
    // Footprint-driven config can discover ports before props have been parsed.
    return (
      this._parsedProps?.footprint ??
      this.props.footprint ??
      this._getImpliedFootprintString?.()
    )
  }

  _addChildrenFromStringFootprint() {
    const { pcbRotation, pcbPinLabels } = this.props
    const pinLabels = this._resolvePinLabels()
    const footprint = this.resolveFootprint()
    if (!footprint) return

    if (typeof footprint === "string") {
      if (isHttpUrl(footprint)) return
      if (isBlobUrl(footprint)) return
      if (isStaticAssetPath(footprint)) return
      if (parseLibraryFootprintRef(footprint)) return
      let fpCircuitJson: AnyCircuitElement[]
      try {
        fpCircuitJson = fp.string(footprint).soup() as AnyCircuitElement[]
      } catch (error) {
        this._queueInvalidFootprintPropMessage(footprint, error)
        return
      }
      const fpComponents = createComponentsFromCircuitJson(
        {
          sourcePortOwner: this,
          componentName: this.name ?? this.componentName,
          componentRotation: pcbRotation,
          footprinterString: footprint,
          pinLabels,
          pcbPinLabels,
        },
        fpCircuitJson,
      )
      this.addAll(fpComponents)
    }
  }

  _addChildrenFromCircuitJsonSymbol() {
    if (this._hasInflatedCircuitJsonSymbol) return

    const symbol = this._parsedProps.symbol
    if (!isCircuitJsonSymbol(symbol)) return
    if (
      this.children.some((component) => component.componentName === "Symbol")
    ) {
      this._hasInflatedCircuitJsonSymbol = true
      return
    }

    const selectedSymbolCircuitJson = selectSymbolCircuitJson(symbol)
    if (selectedSymbolCircuitJson.length === 0) return

    const symbolCircuitJson = normalizeSchematicSymbolCircuitJson(
      selectedSymbolCircuitJson,
    )

    const importedSymbolComponents = createComponentsFromCircuitJson(
      {
        sourcePortOwner: this,
        componentName: this.name ?? this.componentName,
        componentRotation: String(this.props.schRotation ?? 0),
      },
      symbolCircuitJson,
    )

    if (importedSymbolComponents.length === 0) return
    this._hasInflatedCircuitJsonSymbol = true

    const hasImportedSymbolContainer = importedSymbolComponents.some(
      (component) => component.componentName === "Symbol",
    )

    if (!hasImportedSymbolContainer) {
      const symbolComponent = new SymbolComponent({
        name: this.name ?? this.componentName,
      })
      symbolComponent.addAll(importedSymbolComponents)
      this.add(symbolComponent)
      return
    }

    this.addAll(importedSymbolComponents)
  }

  get portMap(): PortMap<PortNames> {
    return new Proxy(
      {},
      {
        get: (target, prop): Port => {
          const symbol = this.children.find(
            (child) => child.componentName === "Symbol",
          )
          const matchingPorts = [...this.children, ...(symbol?.children ?? [])]
            .filter((child): child is Port => child.componentName === "Port")
            .filter((port) => port.isMatchingNameOrAlias(prop as string))
          // Secondary physical ports share aliases with the symbol's primary
          // port, but must not shadow it when resolving an internal connection.
          const port =
            matchingPorts.find((port) => port._isPrimaryPort) ??
            matchingPorts[0]
          if (!port) {
            throw new Error(
              `There was an issue finding the port "${prop.toString()}" inside of a ${
                this.componentName
              } component with name: "${
                this.props.name
              }". This is a bug in @tscircuit/core`,
            )
          }
          return port as Port
        },
      },
    ) as any
  }

  getInstanceForReactElement(element: ReactElement): NormalComponent | null {
    for (const subtree of this.reactSubtrees) {
      if (subtree.element === element) return subtree.component
    }
    return null
  }

  doInitialSourceRender() {
    const ftype = this.config.sourceFtype
    if (!ftype) return
    const { db } = this.root!
    const { _parsedProps: props } = this
    const source_component = db.source_component.insert({
      ftype,
      name: this.name,
      manufacturer_part_number: resolveManufacturerPartNumber(props),
      supplier_part_numbers: props.supplierPartNumbers,
      display_name: props.displayName,
    })
    this.source_component_id = source_component.source_component_id
  }

  getRefDesPrefixes(): string[] | undefined {
    return getDefaultExpectedRefDesPrefixesForFtype(this.config.sourceFtype)
  }

  doInitialCheckRefDesConvention(): void {
    NormalComponent_doInitialCheckRefDesConvention(this)
  }

  /**
   * After ports have their source_port_id assigned, create
   * source_component_internal_connection records so that the connectivity
   * map (and therefore DRC) knows which pins are internally connected.
   */
  doInitialSourceParentAttachment(): void {
    const { db } = this.root!

    const internallyConnectedSourcePortIds = this._getInternallyConnectedPins()
      .map((ports) =>
        ports
          .map((port: Port) => port.source_port_id)
          .filter((id): id is string => id !== null),
      )
      .filter((sourcePortIds) => sourcePortIds.length >= 2)

    if (
      this.source_component_id &&
      internallyConnectedSourcePortIds.length > 0
    ) {
      db.source_component.update(this.source_component_id, {
        internally_connected_source_port_ids: internallyConnectedSourcePortIds,
      })
    }

    for (const sourcePortIds of internallyConnectedSourcePortIds) {
      db.source_component_internal_connection.insert({
        source_component_id: this.source_component_id!,
        subcircuit_id: this.getSubcircuit()?.subcircuit_id!,
        source_port_ids: sourcePortIds,
      })
    }
  }

  updateSourceParentAttachment(): void {
    const { db } = this.root!

    for (const internalConnection of db.source_component_internal_connection.list(
      {
        source_component_id: this.source_component_id!,
      },
    )) {
      db.source_component_internal_connection.delete(
        internalConnection.source_component_internal_connection_id,
      )
    }

    this.doInitialSourceParentAttachment()
  }

  /**
   * Render the schematic component for this NormalComponent using the
   * config.schematicSymbolName if it exists, or create a generic box if
   * no symbol is defined.
   *
   * You can override this method to do more complicated things.
   */
  doInitialSchematicComponentRender() {
    NormalComponent_doInitialSchematicComponentRender(this)
  }

  _getSchematicSymbolDisplayValue(): string | undefined {
    return undefined
  }

  _getInternallyConnectedPins(): Port[][] {
    if (this.internallyConnectedPinNames.length === 0) return []

    const internallyConnectedPorts: Port[][] = []
    for (const netPortNames of this.internallyConnectedPinNames) {
      const ports: Port[] = []
      for (const portName of netPortNames) {
        const port =
          this.portMap[portName as PortNames] ??
          this.portMap[`pin${portName}` as PortNames]
        if (port) ports.push(port as Port)
      }
      internallyConnectedPorts.push(ports)
    }
    return internallyConnectedPorts
  }

  _doInitialSchematicComponentRenderWithSymbol() {
    if (this.root?.schematicDisabled) return
    const { db } = this.root!
    const { _parsedProps: props } = this

    const symbol_name = this._getSchematicSymbolNameOrThrow()

    const symbol: SchSymbol | undefined = symbols[symbol_name]

    const center = this._getGlobalSchematicPositionBeforeLayout()

    if (symbol) {
      const schematic_component = db.schematic_component.insert({
        center,
        size: { ...symbol.size },
        source_component_id: this.source_component_id!,
        is_box_with_pins: true,
        symbol_name,
        schematic_sheet_id: this._resolveSchematicSheetId(),

        symbol_display_value: this._getSchematicSymbolDisplayValue(),
      })
      this.schematic_component_id = schematic_component.schematic_component_id
    }
  }

  _doInitialSchematicComponentRenderWithReactSymbol(
    symbolElement: ReactElement,
  ) {
    if (this.root?.schematicDisabled) return
    const { db } = this.root!

    const center = this._getGlobalSchematicPositionBeforeLayout()

    const schematic_component = db.schematic_component.insert({
      center,
      // width/height are computed in the SchematicComponentSizeCalculation phase
      size: { width: 0, height: 0 },
      source_component_id: this.source_component_id!,
      symbol_display_value: this._getSchematicSymbolDisplayValue(),
      is_box_with_pins: false,
      schematic_sheet_id: this._resolveSchematicSheetId(),
    })
    this.schematic_component_id = schematic_component.schematic_component_id
  }

  _doInitialSchematicComponentRenderWithSchematicBoxDimensions(
    dimensions: SchematicBoxDimensions,
  ) {
    if (this.root?.schematicDisabled) return
    const { db } = this.root!
    const { _parsedProps: props } = this
    this.schematicBoxDimensions = dimensions

    const primaryPortLabels: Record<string, string> = {}
    if (Array.isArray(props.pinLabels)) {
      props.pinLabels.forEach((label: string, index: number) => {
        primaryPortLabels[String(index + 1)] = label
      })
    } else {
      for (const [port, label] of Object.entries(props.pinLabels ?? {})) {
        primaryPortLabels[port] = Array.isArray(label) ? label[0] : label
      }
    }
    const center = this._getGlobalSchematicPositionBeforeLayout()
    const schPortArrangement = this._getSchematicPortArrangement()
    const schematic_component = db.schematic_component.insert({
      center,
      rotation: props.schRotation ?? 0,
      size: dimensions.getSize(),
      // We should be using the full size, but circuit-to-svg incorrectly
      // uses the schematic_component size to draw boxes instead of the
      // schematic_box size
      // size: dimensions.getSizeIncludingPins(),

      port_arrangement: underscorifyPortArrangement(
        schPortArrangement!,
        Array.isArray(props.pinLabels) ? undefined : props.pinLabels,
      ),

      pin_spacing: 0.2,

      // @ts-ignore soup needs to support distance for pin_styles
      pin_styles: underscorifyPinStyles(props.schPinStyle, props.pinLabels),

      port_labels: primaryPortLabels,

      source_component_id: this.source_component_id!,
      schematic_sheet_id: this._resolveSchematicSheetId(),
      metadata: props.kicadSymbolMetadata
        ? { kicad_symbol: props.kicadSymbolMetadata }
        : undefined,
    })
    const hasTopPins = schPortArrangement?.topSide !== undefined
    const hasTopOrBottomPins =
      hasTopPins || schPortArrangement?.bottomSide !== undefined
    const schematic_box_width = dimensions?.getSize().width
    const schematic_box_height = dimensions?.getSize().height
    const manufacturer_part_number_schematic_text = db.schematic_text.insert({
      text: resolveManufacturerPartNumber(props) ?? "",
      schematic_component_id: schematic_component.schematic_component_id,
      anchor: "left",
      rotation: 0,
      position: {
        x: hasTopPins
          ? center.x + (schematic_box_width ?? 0) / 2 + 0.1
          : center.x - (schematic_box_width ?? 0) / 2,
        y: hasTopOrBottomPins
          ? center.y + (schematic_box_height ?? 0) / 2 + 0.35
          : center.y - (schematic_box_height ?? 0) / 2 - 0.13,
      },
      color: "#006464",
      font_size: 0.18,
      schematic_sheet_id: this._resolveSchematicSheetId(),
    })
    const component_name_text = db.schematic_text.insert({
      text: props.displayName ?? props.name ?? "",
      schematic_component_id: schematic_component.schematic_component_id,
      anchor: "left",
      rotation: 0,
      position: {
        x: hasTopPins
          ? center.x + (schematic_box_width ?? 0) / 2 + 0.1
          : center.x - (schematic_box_width ?? 0) / 2,
        y: hasTopOrBottomPins
          ? center.y + (schematic_box_height ?? 0) / 2 + 0.55
          : center.y + (schematic_box_height ?? 0) / 2 + 0.13,
      },
      color: "#006464",
      font_size: 0.18,
      schematic_sheet_id: this._resolveSchematicSheetId(),
    })
    this.schematic_component_id = schematic_component.schematic_component_id
  }

  doInitialPcbComponentRender() {
    if (this.root?.pcbDisabled) return
    const { db } = this.root!
    const { _parsedProps: props } = this
    const subcircuit = this.getSubcircuit()

    // Validate that components can only be placed on top or bottom layers
    const componentLayer = this._getPcbComponentLayer()
    if (componentLayer !== "top" && componentLayer !== "bottom") {
      const error = pcb_component_invalid_layer_error.parse({
        type: "pcb_component_invalid_layer_error",
        message: `Component cannot be placed on layer '${componentLayer}'. Components can only be placed on 'top' or 'bottom' layers.`,
        source_component_id: this.source_component_id!,
        layer: componentLayer,
        subcircuit_id: subcircuit.subcircuit_id ?? undefined,
      })
      db.pcb_component_invalid_layer_error.insert(error)
      // Still create the component but with 'top' as fallback to avoid cascading errors
    }

    // Calculate accumulated rotation from parent transforms
    const globalTransformRotation = this.getGlobalTransformRotation()

    const pcb_component = db.pcb_component.insert({
      center: this._getGlobalPcbPositionBeforeLayout(),
      // Authored (0, 0), in board-world mm; layout transforms it with the pads.
      footprint_origin: this._getGlobalPcbPositionBeforeLayout(),
      // width/height are computed in the PcbComponentSizeCalculation phase
      width: 0,
      height: 0,
      layer:
        componentLayer === "top" || componentLayer === "bottom"
          ? componentLayer
          : "top",
      rotation: normalizeDegrees(globalTransformRotation),
      insertion_direction: this._getPcbComponentInsertionDirection(
        componentLayer,
        globalTransformRotation,
      ),
      source_component_id: this.source_component_id!,
      subcircuit_id: subcircuit.subcircuit_id ?? undefined,
      do_not_place: props.doNotPlace ?? false,
      obstructs_within_bounds: props.obstructsWithinBounds ?? true,
      is_allowed_to_be_off_board: props.allowOffBoard ?? false,
      metadata: props.kicadFootprintMetadata
        ? { kicad_footprint: props.kicadFootprintMetadata }
        : undefined,
    })

    const footprint = this.resolveFootprint()

    // Check if we have a Footprint child (e.g., from inflated circuit JSON)
    const hasFootprintChild = this.children.some(
      (c) => c.componentName === "Footprint",
    )

    if (!footprint && !hasFootprintChild && !this.isGroup) {
      const footprint_error = db.pcb_missing_footprint_error.insert({
        message: `No footprint specified for component: ${this.getString()}`,
        source_component_id: `${this.source_component_id}`,
        error_type: "pcb_missing_footprint_error",
      })

      this.pcb_missing_footprint_error_id =
        footprint_error.pcb_missing_footprint_error_id
    }
    this.pcb_component_id = pcb_component.pcb_component_id

    const manualPlacement =
      this.getSubcircuit()._getPcbManualPlacementForComponent(this)

    if (
      (this.props.pcbX !== undefined || this.props.pcbY !== undefined) &&
      !!manualPlacement
    ) {
      const warning = pcb_manual_edit_conflict_warning.parse({
        type: "pcb_manual_edit_conflict_warning",
        pcb_manual_edit_conflict_warning_id: `pcb_manual_edit_conflict_${this.source_component_id}`,
        message: `${this.getString()} has both manual placement and prop coordinates. pcbX and pcbY will be used. Remove pcbX/pcbY or clear the manual placement.`,
        pcb_component_id: this.pcb_component_id!,
        source_component_id: this.source_component_id!,
        subcircuit_id: subcircuit.subcircuit_id ?? undefined,
      })
      db.pcb_manual_edit_conflict_warning.insert(warning)
    }
  }

  /**
   * At this stage, the smtpads/pcb primitives are placed, so we can compute
   * the width/height of the component
   */
  doInitialPcbComponentSizeCalculation(): void {
    if (this.root?.pcbDisabled) return
    if (!this.pcb_component_id) return
    const { db } = this.root!

    NormalComponent_addInternalConnectionFabricationNotes(this)

    const bounds = getBoundsOfPcbComponents(this.children)

    if (bounds.width === 0 || bounds.height === 0) return

    const center = {
      x: (bounds.minX + bounds.maxX) / 2,
      y: (bounds.minY + bounds.maxY) / 2,
    }

    db.pcb_component.update(this.pcb_component_id!, {
      center,
      width: bounds.width,
      height: bounds.height,
    })
  }

  updatePcbComponentSizeCalculation(): void {
    this.doInitialPcbComponentSizeCalculation()
  }

  /** Calculate a custom schematic symbol's body bounds from its graphics. */
  doInitialSchematicComponentSizeCalculation(): void {
    if (this.root?.schematicDisabled) return
    if (!this.schematic_component_id) return

    const { db } = this.root!
    const schematic_component = db.schematic_component.get(
      this.schematic_component_id,
    )

    // Only update size for custom symbols (not predefined symbols)
    if (!schematic_component) return

    // Text labels are separate from the symbol body and must not shift its bounds.
    const schematicElements: any[] = []
    const collectSchematicPrimitives = (children: any[]) => {
      for (const child of children) {
        if (
          child.isSchematicPrimitive &&
          child.componentName === "SchematicLine"
        ) {
          const line = db.schematic_line.get((child as any).schematic_line_id)
          if (line) schematicElements.push(line)
        }
        if (
          child.isSchematicPrimitive &&
          child.componentName === "SchematicRect"
        ) {
          const rect = db.schematic_rect.get((child as any).schematic_rect_id)
          if (rect) schematicElements.push(rect)
        }
        if (
          child.isSchematicPrimitive &&
          child.componentName === "SchematicCircle"
        ) {
          const circle = db.schematic_circle.get(
            (child as any).schematic_circle_id,
          )
          if (circle) schematicElements.push(circle)
        }
        if (
          child.isSchematicPrimitive &&
          child.componentName === "SchematicArc"
        ) {
          const arc = db.schematic_arc.get((child as any).schematic_arc_id)
          if (arc) schematicElements.push(arc)
        }
        if (
          child.isSchematicPrimitive &&
          child.componentName === "SchematicPath"
        ) {
          const pathIds = (child as any).schematic_path_ids as string[]
          if (pathIds) {
            for (const pathId of pathIds) {
              const path = db.schematic_path.get(pathId)
              if (path) schematicElements.push(path)
            }
          }
        }
        // Recursively check children
        if (child.children && child.children.length > 0) {
          collectSchematicPrimitives(child.children)
        }
      }
    }
    collectSchematicPrimitives(this.children)
    if (schematicElements.length === 0) return

    const bounds = getBoundsForSchematic(schematicElements)
    const width = Math.abs(bounds.maxX - bounds.minX)
    const height = Math.abs(bounds.maxY - bounds.minY)

    if (width === 0 && height === 0) return

    // Calculate the center of the bounds
    // The schematic_component center should be centered around its contents
    const centerX = (bounds.minX + bounds.maxX) / 2
    const centerY = (bounds.minY + bounds.maxY) / 2

    // Update the schematic component with calculated bounds and center
    db.schematic_component.update(this.schematic_component_id!, {
      center: {
        x: centerX,
        y: centerY,
      },
      size: {
        width,
        height,
      },
    })
  }

  updateSchematicComponentSizeCalculation(): void {
    this.doInitialSchematicComponentSizeCalculation()
  }

  doInitialPcbComponentAnchorAlignment(): void {
    NormalComponent_doInitialPcbComponentAnchorAlignment(this)
  }

  updatePcbComponentAnchorAlignment(): void {
    this.doInitialPcbComponentAnchorAlignment()
  }

  doInitialResolveFootprintPinLabels(): void {
    NormalComponent_doInitialResolveFootprintPinLabels(this)
  }

  updateResolveFootprintPinLabels(): void {
    this.doInitialResolveFootprintPinLabels()
  }

  _renderReactSubtree(element: ReactElement): ReactSubtree {
    const component = createInstanceFromReactElement(element)
    return {
      element,
      component,
    }
  }

  doInitialInitializePortsFromChildren(): void {
    this.initPorts()
  }

  updateInitializePortsFromChildren(): void {
    this.initPorts()
  }

  protected getGlobalTransformRotation(): number {
    const globalTransform = this._computePcbGlobalTransformBeforeLayout()
    const decomposedTransform = decomposeTSR(globalTransform)
    return (decomposedTransform.rotation.angle * 180) / Math.PI
  }

  private _footprintChildCache?: {
    children: PrimitiveComponent[]
    childrenVersion: number
    childCount: number
    footprintChild: PrimitiveComponent | undefined
  }

  private _getFootprintMetadataForPcbComponent():
    | {
        insertionDirection?: FootprintInsertionDirection
        cutoutApertureDirection?: FootprintInsertionDirection
        originalLayer?: LayerRef
      }
    | undefined {
    // Cache the child, not its metadata: live footprint properties still take effect.
    // Most boards have no footprint; avoid scanning every placed part for every pad.
    if (
      !this._footprintChildCache ||
      this._footprintChildCache.children !== this.children ||
      this._footprintChildCache.childrenVersion !== this._childrenVersion ||
      this._footprintChildCache.childCount !== this.children.length
    ) {
      this._footprintChildCache = {
        children: this.children,
        childrenVersion: this._childrenVersion,
        childCount: this.children.length,
        footprintChild: this.children.find(
          (c) => c.componentName === "Footprint",
        ),
      }
    }
    const { footprintChild } = this._footprintChildCache

    if (footprintChild) {
      return {
        insertionDirection: footprintChild._parsedProps.insertionDirection,
        cutoutApertureDirection:
          footprintChild._parsedProps.cutoutApertureDirection,
        originalLayer: footprintChild._parsedProps.originalLayer,
      }
    }

    const footprint = this.resolveFootprint()

    if (isValidElement(footprint)) {
      const footprintProps = footprint.props as {
        insertionDirection?: FootprintInsertionDirection
        cutoutApertureDirection?: FootprintInsertionDirection
        originalLayer?: LayerRef
      }
      return {
        insertionDirection: footprintProps.insertionDirection,
        cutoutApertureDirection: footprintProps.cutoutApertureDirection,
        originalLayer: footprintProps.originalLayer,
      }
    }

    if (footprint?.componentName === "Footprint") {
      return {
        insertionDirection:
          footprint._parsedProps?.insertionDirection ??
          footprint.props?.insertionDirection,
        cutoutApertureDirection:
          footprint._parsedProps?.cutoutApertureDirection ??
          footprint.props?.cutoutApertureDirection,
        originalLayer:
          footprint._parsedProps?.originalLayer ??
          footprint.props?.originalLayer,
      }
    }

    // These footprinter families describe straight headers unless rightangle
    // is requested. Pad geometry alone cannot distinguish their insertion axis.
    if (
      typeof footprint === "string" &&
      /^(pinrow|headermodule|smdpinheader)(?=\d|_|$)/.test(footprint)
    ) {
      const params = fp.string(footprint).params()
      if (!params.rightangle) return { insertionDirection: "from_above" }
    }

    return undefined
  }

  protected _getPcbComponentLayer(): LayerRef {
    return (
      this._parsedProps.layer ??
      (this._getFootprintOriginalLayer() === "bottom" ? "bottom" : "top")
    )
  }

  _getFootprintOriginalLayer(): LayerRef | undefined {
    return this._getFootprintMetadataForPcbComponent()?.originalLayer
  }

  protected _getPcbComponentInsertionDirection(
    componentLayer: LayerRef,
    rotationDegrees: number = this.getGlobalTransformRotation(),
  ): PcbComponent["insertion_direction"] | undefined {
    const footprintMetadata = this._getFootprintMetadataForPcbComponent()
    if (!footprintMetadata?.insertionDirection) return undefined

    return transformFootprintInsertionDirection({
      insertionDirection: footprintMetadata.insertionDirection,
      rotationDegrees,
      isFlipped: isFootprintFlipped({
        componentLayer,
        originalLayer: footprintMetadata.originalLayer,
      }),
    })
  }

  /**
   * The connector insertion axis as a continuous unit direction in Circuit
   * JSON's board-world XYZ frame (+Z above the board). This is a direction, not
   * a position, so it has no units or translation. It receives the same
   * rotation and layer flip as the footprint's pads.
   */
  _getPcbComponentInsertionAxisDirection(
    componentLayer: LayerRef,
    rotationDegrees: number = this.getGlobalTransformRotation(),
  ): { x: number; y: number; z: number } | undefined {
    const footprintMetadata = this._getFootprintMetadataForPcbComponent()
    if (!footprintMetadata?.insertionDirection) return undefined

    return transformFootprintInsertionDirectionVector({
      insertionDirection: footprintMetadata.insertionDirection,
      rotationDegrees,
      isFlipped: isFootprintFlipped({
        componentLayer,
        originalLayer: footprintMetadata.originalLayer,
      }),
    })
  }

  /**
   * The enclosure aperture's outward axis as a continuous unit direction in
   * board XYZ (+Z above the board). It is a direction, not a point, and receives
   * the same rotation and layer transform as the footprint's pads.
   *
   * The emitted named direction is deliberately quantized because it chooses a
   * Cartesian wall. A cutting tool must use this unquantized companion instead:
   * at +45 degrees the chosen wall can still be x_neg while the physical axis
   * is exactly halfway toward y_neg, and reconstructing that angle from the
   * component rotation loses which side of the tie core selected.
   */
  _getEnclosureApertureAxisDirection(
    componentLayer: LayerRef,
    rotationDegrees: number = this.getGlobalTransformRotation(),
  ): { x: number; y: number; z: number } | undefined {
    const footprintMetadata = this._getFootprintMetadataForPcbComponent()
    const apertureDirection =
      footprintMetadata?.cutoutApertureDirection ??
      footprintMetadata?.insertionDirection
    if (!apertureDirection) return undefined

    return transformFootprintInsertionDirectionVector({
      insertionDirection: apertureDirection,
      rotationDegrees,
      isFlipped: isFootprintFlipped({
        componentLayer,
        originalLayer: footprintMetadata?.originalLayer,
      }),
    })
  }

  doInitialReactSubtreesRender(): void {
    // Add React-based footprint subtree if provided
    const fpElm = this.props.footprint
    if (isValidElement(fpElm)) {
      const hasFootprintChild = this.children.some(
        (c) => c.componentName === "Footprint",
      )
      if (!hasFootprintChild) {
        this.add(fpElm)
      }
    }

    // Add React-based symbol subtree if provided
    const symElm = this.props.symbol
    if (isValidElement(symElm)) {
      const hasSymbolChild = this.children.some(
        (c) => c.componentName === "Symbol",
      )
      if (!hasSymbolChild) {
        this.add(symElm)
      }
    }

    // Add React-based cadModel subtree (CadAssembly or CadModel) if provided
    const cmElm = this.props.cadModel
    if (isValidElement(cmElm)) {
      // Mark that CAD will be handled by child elements to avoid parent inserting a CAD model
      this._isCadModelChild = true

      const hasCadAssemblyChild = this.children.some(
        (c) => c.componentName === "CadAssembly",
      )
      const hasCadModelChild = this.children.some(
        (c) => c.componentName === "CadModel",
      )
      if (!hasCadAssemblyChild && !hasCadModelChild) {
        this.add(cmElm)
      }
    }

    const spiceModelElm = (this.props as { spiceModel?: SpiceModelElement })
      .spiceModel
    if (isValidElement(spiceModelElm)) {
      const hasSpiceModelChild = this.children.some(
        (c) => c.componentName === "SpiceModel",
      )
      if (!hasSpiceModelChild) {
        this.add(spiceModelElm)
      }
    }
  }

  doInitialPcbFootprintStringRender(): void {
    NormalComponent_doInitialPcbFootprintStringRender(this, (name, effect) =>
      this._queueAsyncEffect(name, effect),
    )
  }

  /**
   * Get all ports from children, including ports inside Symbol.
   * This doesn't use selectAll to avoid caching issues during initPorts.
   */
  _getAllPortsFromChildren(): Port[] {
    const ports: Port[] = []
    const collectPorts = (component: PrimitiveComponent) => {
      if (component.componentName === "Port") {
        ports.push(component as Port)
      }
      for (const child of component.children) {
        collectPorts(child)
      }
    }
    for (const child of this.children) {
      collectPorts(child)
    }
    return ports
  }

  _hasExistingPortExactly(port1: Port): boolean {
    // Check all ports including those inside Symbol
    const existingPorts = this._getAllPortsFromChildren()
    return existingPorts.some((port2) => {
      const aliases1 = port1.getNameAndAliases()
      const aliases2 = port2.getNameAndAliases()
      return (
        aliases1.length === aliases2.length &&
        aliases1.every((alias) => aliases2.includes(alias))
      )
    })
  }

  /**
   * Check if a port with the same pinNumber already exists.
   * This is used to prevent duplicate ports for the same physical pin.
   * Note: We only check pinNumber, not aliases, because different physical pins
   * can have the same alias (e.g., multiple GND pins).
   */
  _hasMatchingPort(port1: Port): boolean {
    const existingPorts = this._getAllPortsFromChildren()
    const pinNumber1 = port1._parsedProps.pinNumber
    if (pinNumber1 === undefined) return false
    return existingPorts.some(
      (port2) => port2._parsedProps.pinNumber === pinNumber1,
    )
  }

  add(componentOrElm: PrimitiveComponent | ReactElement) {
    let component: PrimitiveComponent
    if (isReactElement(componentOrElm)) {
      const subtree = this._renderReactSubtree(componentOrElm)
      this.reactSubtrees.push(subtree)
      component = subtree.component
    } else {
      component = componentOrElm as PrimitiveComponent
    }

    if (component.componentName === "Port") {
      if (this._hasExistingPortExactly(component as Port)) return
      if (this._hasMatchingPort(component as Port)) {
        debug(
          `Skipping port ${component} because a matching port already exists`,
        )
        return
      }
    }

    super.add(component)
  }

  getPortsFromFootprint(opts?: {
    additionalAliases?: Record<string, string[]>
    allowImplicitPinNumbers?: boolean
    collectInferredInternallyConnectedPins?: boolean
  }): Port[] {
    let inferredInternallyConnectedPinNames: string[][] | undefined = undefined
    if (opts?.collectInferredInternallyConnectedPins) {
      inferredInternallyConnectedPinNames =
        this._inferredInternallyConnectedPinNames
    }

    const physicalPinLabels =
      this._parsedProps?.pinLabels ?? this.props.pinLabels
    const hasPhysicalPins =
      physicalPinLabels &&
      !Array.isArray(physicalPinLabels) &&
      Object.keys(physicalPinLabels).some(isPhysicalPinName)
    const implicitPinNumberByHint = new Map<string, number>()
    const ambiguousHints = new Set<string>()
    const rawExplicitPinLabels =
      this._parsedProps?.pinLabels ?? this.props.pinLabels
    const explicitPinLabels =
      rawExplicitPinLabels && !Array.isArray(rawExplicitPinLabels)
        ? getNumericPinLabels(rawExplicitPinLabels)
        : rawExplicitPinLabels
    if (explicitPinLabels) {
      const pinLabelEntries = Array.isArray(explicitPinLabels)
        ? explicitPinLabels.map((label, index) => [`pin${index + 1}`, label])
        : Object.entries(explicitPinLabels)

      for (const [pinKey, labelOrLabels] of pinLabelEntries) {
        const pinNumber = getPinNumberFromPinLabelsKey(pinKey)
        if (pinNumber === null) continue
        const labels = Array.isArray(labelOrLabels)
          ? labelOrLabels
          : [labelOrLabels]
        for (const label of labels) {
          if (typeof label === "string" && label.length > 0) {
            const previousPinNumber = implicitPinNumberByHint.get(label)
            if (
              hasPhysicalPins &&
              previousPinNumber !== undefined &&
              previousPinNumber !== pinNumber
            ) {
              ambiguousHints.add(label)
            }
            implicitPinNumberByHint.set(label, pinNumber)
          }
        }
      }
    }

    for (const hint of ambiguousHints) implicitPinNumberByHint.delete(hint)

    const primaryPortOpts = {
      ...opts,
      inferSharedAliases: !hasPhysicalPins,
      getPhysicalPinName: (pinNumber: number) =>
        this._getPhysicalPinName(pinNumber),
      inferredInternallyConnectedPinNames,
      implicitPinNumberByHint,
    }
    let footprint = this.resolveFootprint()
    if (
      typeof footprint === "string" &&
      parseLibraryFootprintRef(footprint) &&
      this.children.some((c) => c.componentName === "Footprint")
    ) {
      footprint = this.children.find((c) => c.componentName === "Footprint")
    } else if (!footprint || isValidElement(footprint)) {
      footprint = this.children.find((c) => c.componentName === "Footprint")
    }

    if (typeof footprint === "string") {
      if (isHttpUrl(footprint)) return []
      if (isBlobUrl(footprint)) return []
      if (isStaticAssetPath(footprint)) return []
      if (parseLibraryFootprintRef(footprint)) return []
      let fpCircuitJson: AnyCircuitElement[]
      try {
        fpCircuitJson = fp.string(footprint).soup() as AnyCircuitElement[]
      } catch (error) {
        this._queueInvalidFootprintPropMessage(footprint, error)
        return []
      }

      return getPrimaryPortsFromPortHintGroups(
        fpCircuitJson.flatMap((elm) =>
          "port_hints" in elm && elm.port_hints
            ? [
                {
                  hints: elm.port_hints,
                  originDescription: `footprint:string:${footprint}:port_hints[0]:${elm.port_hints[0]}`,
                },
              ]
            : [],
        ),
        primaryPortOpts,
      )
    }
    if (
      !isValidElement(footprint) &&
      footprint &&
      footprint.componentName === "Footprint"
    ) {
      const fp = footprint as Footprint

      return getPrimaryPortsFromPortHintGroups(
        fp.children.flatMap((fpChild) =>
          fpChild.props.portHints
            ? [
                {
                  hints: fpChild.props.portHints,
                  originDescription: `footprint:${footprint}`,
                  component: fpChild,
                },
              ]
            : [],
        ),
        primaryPortOpts,
      )
    }

    // Explore children for possible smtpads etc.
    if (!footprint) {
      return getPrimaryPortsFromPortHintGroups(
        this.children
          .filter((child) => child.props.portHints && child.isPcbPrimitive)
          .map((child) => ({
            hints: child.props.portHints,
            originDescription: "direct PCB primitive",
            component: child,
          })),
        { ...primaryPortOpts, allowImplicitPinNumbers: false },
      )
    }
    return []
  }

  private _queueInvalidFootprintPropMessage(
    footprint: string,
    error: unknown,
  ): void {
    const rawErrorMessage =
      error instanceof Error ? error.message : String(error)
    const isLikelyMissingLibraryPrefix =
      footprint.includes("/") && !footprint.includes(":")
    const isLikelyJlcpcbPartNumber = /^c\d+$/i.test(footprint)
    const resolvedJlcpcbPartNumber = isLikelyJlcpcbPartNumber
      ? `C${footprint.replace(/^c/i, "")}`
      : null
    const helpfulHint = isLikelyMissingLibraryPrefix
      ? ` If this is a KiCad footprint, use "kicad:${footprint}".`
      : resolvedJlcpcbPartNumber
        ? ` If this is a JLCPCB part number, use "jlcpcb:${resolvedJlcpcbPartNumber}".`
        : ""
    const message = `Invalid footprint prop on ${this.getDisplayName()}: "${footprint}".${helpfulHint} Parser details: ${rawErrorMessage}`
    if (!this._invalidFootprintPropMessages.includes(message)) {
      this._invalidFootprintPropMessages.push(message)
    }
  }

  private _insertInvalidFootprintPropErrors(): void {
    for (const message of this._invalidFootprintPropMessages) {
      this.root!.db.source_invalid_component_property_error.insert({
        source_component_id: this.source_component_id || "",
        property_name: "footprint",
        message,
        error_type: "source_invalid_component_property_error",
      })
    }
    this._invalidFootprintPropMessages = []
  }

  getPortsFromSchematicSymbol(): Port[] {
    if (this.root?.schematicDisabled) return []
    const { config } = this
    if (!config.schematicSymbolName) return []
    const symbol: SchSymbol = (symbols as any)[config.schematicSymbolName]
    if (!symbol) return []
    const newPorts: Port[] = []
    for (const symbolPort of symbol.ports) {
      const port = getPortFromHints(symbolPort.labels)
      if (port) {
        port.schematicSymbolPortDef = symbolPort
        newPorts.push(port)
      }
    }
    return newPorts
  }

  doInitialCreateNetsFromProps(): void {
    this._createNetsFromProps(this._getNetsFromConnectionsProp())
  }

  _getNetsFromConnectionsProp(): string[] {
    const { _parsedProps: props } = this
    const propsWithConnections: string[] = []
    if (props.connections) {
      for (const [pinName, target] of Object.entries(props.connections)) {
        const targets = Array.isArray(target) ? target : [target]
        for (const targetPath of targets) {
          propsWithConnections.push(String(targetPath))
        }
      }
    }
    return propsWithConnections
  }

  _createNetsFromProps(propsWithConnections: (string | undefined | null)[]) {
    createNetsFromProps(this, propsWithConnections)
  }

  _getPcbCircuitJsonBounds(): {
    center: { x: number; y: number }
    bounds: { left: number; top: number; right: number; bottom: number }
    width: number
    height: number
  } {
    const { db } = this.root!
    if (!this.pcb_component_id) return super._getPcbCircuitJsonBounds()

    const pcb_component = db.pcb_component.get(this.pcb_component_id)!

    return {
      center: { x: pcb_component.center.x, y: pcb_component.center.y },
      bounds: {
        left: pcb_component.center.x - pcb_component.width / 2,
        top: pcb_component.center.y - pcb_component.height / 2,
        right: pcb_component.center.x + pcb_component.width / 2,
        bottom: pcb_component.center.y + pcb_component.height / 2,
      },
      width: pcb_component.width,
      height: pcb_component.height,
    }
  }

  _getPinCountFromSchematicPortArrangement(): number {
    const schPortArrangement = this._getSchematicPortArrangement()
    if (!schPortArrangement) return 0

    const isExplicitPinMapping =
      isExplicitPinMappingArrangement(schPortArrangement)
    if (!isExplicitPinMapping) {
      return (
        (schPortArrangement.leftSize ?? schPortArrangement.leftPinCount ?? 0) +
        (schPortArrangement.rightSize ??
          schPortArrangement.rightPinCount ??
          0) +
        (schPortArrangement.topSize ?? schPortArrangement.topPinCount ?? 0) +
        (schPortArrangement.bottomSize ??
          schPortArrangement.bottomPinCount ??
          0)
      )
    }

    const pins = getPinsFromPortArrangement(schPortArrangement)
    let maxPinNumber = 0

    for (const pin of pins) {
      if (typeof pin === "number") {
        maxPinNumber = Math.max(maxPinNumber, pin)
        continue
      }

      const directPinNumber = getPinNumberFromPinLabelsKey(pin)
      if (directPinNumber !== null) {
        maxPinNumber = Math.max(maxPinNumber, directPinNumber)
        continue
      }

      const pinLabels = this._parsedProps.pinLabels
      if (pinLabels) {
        maxPinNumber = Math.max(
          maxPinNumber,
          parsePinNumberFromLabelsOrThrow(pin, pinLabels),
        )
      }
    }

    return Math.max(maxPinNumber, pins.length)
  }

  _getPrimaryPinCount(): number {
    const schPortArrangement = this._getSchematicPortArrangement()

    // If schPortArrangement exists, use only that for pin count
    if (schPortArrangement) {
      const pinCountFromSchematicPortArrangement =
        this._getPinCountFromSchematicPortArrangement()

      return pinCountFromSchematicPortArrangement
    }

    const portsFromFootprint = this.getPortsFromFootprint()
    if (portsFromFootprint.length > 0) {
      return portsFromFootprint.filter((port) => port._isPrimaryPort).length
    }

    // If no footprint ports, try to infer from pinLabels
    const { pinLabels } = this._parsedProps
    if (pinLabels) {
      if (Array.isArray(pinLabels)) {
        return pinLabels.length
      }

      const pinNumbers = Object.keys(pinLabels)
        .map((k) => getPinNumberFromPinLabelsKey(k))
        .filter((n): n is number => n !== null && !Number.isNaN(n))

      if (pinNumbers.length > 0) {
        return Math.max(...pinNumbers)
      }

      return Object.keys(pinLabels).length
    }

    return 0
  }

  /**
   * Override the schematic port arrangement if you want to customize where pins
   * appear on a schematic box, e.g. for a pin header
   */
  _getSchematicPortArrangement(): SchematicPortArrangement | null {
    return (
      this._parsedProps.schPinArrangement ??
      this._parsedProps.schPortArrangement
    )
  }

  /**
   * Extract pin labels from ports using existing Port logic
   */
  _getPinLabelsFromPorts(): Record<string, string> {
    const ports = this.selectAll("port") as Port[]
    const pinLabels: Record<string, string> = {}

    for (const port of ports) {
      const pinNumber = port.props.pinNumber
      if (pinNumber !== undefined) {
        const bestLabel = port._getBestDisplayPinLabel()
        if (bestLabel) {
          pinLabels[`pin${pinNumber}`] = bestLabel
        }
      }
    }

    return pinLabels
  }

  _getImplicitSparseSchematicPortArrangement(
    pinCount: number,
  ): PortArrangement | undefined {
    const pinNumbers = Array.from(
      new Set(
        this._getAllPortsFromChildren()
          .filter((port) => port._isPrimaryPort)
          .map((port) => port._parsedProps.pinNumber)
          .filter((pinNumber): pinNumber is number => pinNumber !== undefined),
      ),
    ).sort((a, b) => a - b)

    if (pinNumbers.length !== pinCount) return undefined
    const hasSparsePinNumbers = pinNumbers.some(
      (pinNumber, index) => pinNumber !== index + 1,
    )
    if (!hasSparsePinNumbers) return undefined

    const rightSize = Math.floor(pinCount / 2)
    const leftSize = pinCount - rightSize

    return {
      leftSide: { pins: pinNumbers.slice(0, leftSize) },
      rightSide: { pins: pinNumbers.slice(leftSize) },
    }
  }

  /**
   * Port arrangement for the schematic box when the user gave none and the
   * pin numbers are not sparse. Returning undefined keeps the generic layout,
   * which splits the pins between the left and right sides.
   */
  _getDefaultSchematicBoxPortArrangement(
    _pinCount: number,
  ): PortArrangement | undefined {
    return undefined
  }

  /**
   * Schematic box width when the user gave no schWidth. Returning undefined
   * keeps the generic sizing, which leaves room for two facing columns of
   * pin labels.
   */
  _getDefaultSchematicBoxWidth(_params: {
    pinLabels: Record<string, string | readonly string[]>
    schPortArrangement: PortArrangement | null | undefined
  }): number | undefined {
    return undefined
  }

  _getSchematicBoxDimensions(): SchematicBoxDimensions | null {
    if (this.schematicBoxDimensions) return this.schematicBoxDimensions
    return this._computeSchematicBoxDimensions()
  }

  _computeSchematicBoxDimensions(): SchematicBoxDimensions | null {
    // Only valid if we don't have a schematic symbol
    if (this.getSchematicSymbol()) return null
    if (
      !this.config.shouldRenderAsSchematicBox &&
      !this._parsedProps?.showAsSchematicBox
    ) {
      return null
    }

    const { _parsedProps: props } = this

    const pinCount = this._getPrimaryPinCount()

    const pinSpacing = 0.2

    const pinLabelsFromPorts = this._getPinLabelsFromPorts()
    const pinLabelsFromProps = Array.isArray(props.pinLabels)
      ? Object.fromEntries(
          props.pinLabels.map((label: string, pinIndex: number) => [
            `pin${pinIndex + 1}`,
            label,
          ]),
        )
      : props.pinLabels
        ? getNumericPinLabels(props.pinLabels)
        : undefined
    // Merge with props.pinLabels for label-to-pin-number mapping
    const allPinLabels = {
      ...pinLabelsFromPorts,
      ...pinLabelsFromProps,
    }
    const schPortArrangement =
      this._getSchematicPortArrangement() ??
      this._getImplicitSparseSchematicPortArrangement(pinCount) ??
      this._getDefaultSchematicBoxPortArrangement(pinCount)

    // Validate physical aliases against the original package map before its
    // numeric layout representation loses physical-name metadata.
    if (
      props.pinLabels &&
      !Array.isArray(props.pinLabels) &&
      Object.keys(props.pinLabels).some(isPhysicalPinName) &&
      schPortArrangement
    ) {
      for (const pin of getPinsFromPortArrangement(schPortArrangement)) {
        parsePinNumberFromLabelsOrThrow(pin, props.pinLabels)
      }
    }

    return getAllDimensionsForSchematicBox({
      schWidth:
        props.schWidth ??
        this._getDefaultSchematicBoxWidth({
          pinLabels: allPinLabels,
          schPortArrangement,
        }),
      schHeight: props.schHeight,
      schPinSpacing: pinSpacing,
      numericSchPinStyle: getNumericSchPinStyle(
        props.schPinStyle,
        !Array.isArray(props.pinLabels)
          ? (props.pinLabels ?? allPinLabels)
          : allPinLabels,
      ),

      pinCount,

      schPortArrangement,
      pinLabels: allPinLabels,
    })
  }

  getFootprinterString(): string | null {
    const footprint = this.resolveFootprint()
    if (typeof footprint === "string") {
      return footprint
    }
    return null
  }

  doInitialCadModelRender(): void {
    if (this._isCadModelChild) return
    if (this.props.doNotPlace) return
    const { db } = this.root!
    const { boardThickness = 0 } = this._getBoard() ?? {}
    const cadModelProp = this._parsedProps.cadModel
    const cadModelOrFootprinterString =
      cadModelProp === undefined ? this._asyncFootprintCadModel : cadModelProp
    // A string cadModel is a footprinter string that procedurally generates
    // the model, independently of the component's PCB footprint.
    const cadModelFootprinterString =
      typeof cadModelOrFootprinterString === "string"
        ? cadModelOrFootprinterString
        : undefined
    const cadModel =
      typeof cadModelOrFootprinterString === "string"
        ? undefined
        : cadModelOrFootprinterString
    const footprintString = this.getFootprinterString() ?? undefined

    let footprintIsFootprinterString = false
    if (footprintString) {
      footprintIsFootprinterString =
        !parseLibraryFootprintRef(footprintString) &&
        !isHttpUrl(footprintString) &&
        !isBlobUrl(footprintString) &&
        !isStaticAssetPath(footprintString)
    }

    if (!this.pcb_component_id) return
    if (cadModel === null) return

    // Use post-layout bounds
    const bounds = this._getPcbCircuitJsonBounds()

    const sourceRotationOffset =
      cadModel?.pcbRotationOffset ?? cadModel?.rotationOffset
    const rotationOffset = rotation3.parse({
      x: 0,
      y: 0,
      z: typeof sourceRotationOffset === "number" ? sourceRotationOffset : 0,
      ...(typeof sourceRotationOffset === "object" ? sourceRotationOffset : {}),
    })

    const positionOffset = point3.parse({
      x: 0,
      y: 0,
      z: 0,
      ...(typeof cadModel?.positionOffset === "object"
        ? cadModel.positionOffset
        : {}),
    })

    const zOffsetFromSurface =
      cadModel &&
      typeof cadModel === "object" &&
      "zOffsetFromSurface" in cadModel
        ? cadModel.zOffsetFromSurface !== undefined
          ? distance.parse(
              (cadModel as { zOffsetFromSurface?: unknown }).zOffsetFromSurface,
            )
          : 0
        : 0

    const computedLayer = this.props.layer === "bottom" ? "bottom" : "top"

    const pcbComponent = db.pcb_component.get(this.pcb_component_id)
    const globalTransform = this._computePcbGlobalTransformBeforeLayout()
    const decomposedTransform = decomposeTSR(globalTransform)
    const preLayoutRotation =
      (decomposedTransform.rotation.angle * 180) / Math.PI
    const totalRotation =
      pcbComponent?.position_mode === "packed"
        ? (pcbComponent.rotation ?? preLayoutRotation)
        : preLayoutRotation
    const isBottomLayer = computedLayer === "bottom"

    if (
      !cadModel &&
      !cadModelFootprinterString &&
      !footprintIsFootprinterString
    ) {
      let cadComponentPlacement = {
        position: {
          x: bounds.center.x,
          y: bounds.center.y,
          z:
            computedLayer === "bottom"
              ? -boardThickness / 2
              : boardThickness / 2,
        },
        rotation: composeCadModelRotation({
          layer: computedLayer,
          pcbCcwRotationDegrees: totalRotation,
          modelCcwRotationOffsetDegrees: { x: 0, y: 0, z: 0 },
        }),
      }
      cadComponentPlacement = getFoldedCadComponentPlacement(
        this,
        cadComponentPlacement,
      )
      const cadComponent = db.cad_component.insert({
        ...cadComponentPlacement,
        pcb_component_id: this.pcb_component_id,
        source_component_id: this.source_component_id!,
        model_origin_alignment: "center_of_component_on_board_surface",
        anchor_alignment: "center_of_component_on_board_surface",
        show_as_bounding_box: true,
        show_as_translucent_model: this._parsedProps.showAsTranslucentModel,
      } as any)
      this.cad_component_id = cadComponent.cad_component_id
      return
    }

    let footprinterStringForCadComponent = cadModelFootprinterString
    if (
      !footprinterStringForCadComponent &&
      !cadModel &&
      footprintIsFootprinterString
    ) {
      footprinterStringForCadComponent = footprintString
    }

    const footprintOrigin = pcbComponent?.footprint_origin ?? bounds.center
    let cadComponentPlacement = {
      position: {
        x: footprintOrigin.x + positionOffset.x,
        y: footprintOrigin.y + positionOffset.y,
        z:
          (computedLayer === "bottom"
            ? -boardThickness / 2
            : boardThickness / 2) +
          (computedLayer === "bottom"
            ? -zOffsetFromSurface
            : zOffsetFromSurface) +
          positionOffset.z,
      },
      rotation: composeCadModelRotation({
        layer: computedLayer,
        pcbCcwRotationDegrees: totalRotation,
        modelCcwRotationOffsetDegrees: rotationOffset,
      }),
    }
    cadComponentPlacement = getFoldedCadComponentPlacement(
      this,
      cadComponentPlacement,
    )
    const cadComponent = db.cad_component.insert({
      // TODO z maybe depends on layer
      ...cadComponentPlacement,
      pcb_component_id: this.pcb_component_id!,
      source_component_id: this.source_component_id!,
      model_stl_url:
        "stlUrl" in (cadModel ?? {})
          ? this._addCachebustToModelUrl((cadModel as CadModelStl).stlUrl)
          : undefined,
      model_obj_url:
        "objUrl" in (cadModel ?? {})
          ? this._addCachebustToModelUrl((cadModel as CadModelObj).objUrl)
          : undefined,
      model_mtl_url:
        "mtlUrl" in (cadModel ?? {})
          ? this._addCachebustToModelUrl((cadModel as CadModelObj).mtlUrl)
          : undefined,
      model_gltf_url:
        "gltfUrl" in (cadModel ?? {})
          ? this._addCachebustToModelUrl((cadModel as CadModelGltf).gltfUrl)
          : undefined,
      model_glb_url:
        "glbUrl" in (cadModel ?? {})
          ? this._addCachebustToModelUrl((cadModel as CadModelGlb).glbUrl)
          : undefined,
      model_step_url:
        "stepUrl" in (cadModel ?? {})
          ? this._addCachebustToModelUrl((cadModel as CadModelStep).stepUrl)
          : undefined,
      model_wrl_url:
        "wrlUrl" in (cadModel ?? {})
          ? this._addCachebustToModelUrl((cadModel as CadModelWrl).wrlUrl)
          : undefined,
      model_jscad:
        "jscad" in (cadModel ?? {})
          ? (cadModel as CadModelJscad).jscad
          : undefined,
      model_unit_to_mm_scale_factor:
        typeof cadModel?.modelUnitToMmScale === "number"
          ? cadModel.modelUnitToMmScale
          : undefined,
      model_board_normal_direction: cadModel?.modelBoardNormalDirection,
      model_origin_alignment: "center_of_component_on_board_surface",
      anchor_alignment: "center_of_component_on_board_surface",
      // Generated footprint models use footprint-local, right-handed mm
      // (+Z above copper). Their authored (0,0,0) is the footprintOrigin used
      // by cadComponentPlacement above, not the center of the mesh's contacts.
      model_origin_position:
        cadModel?.modelOriginPosition ??
        (footprinterStringForCadComponent ? { x: 0, y: 0, z: 0 } : undefined),
      // The authored extent, carried on the record so consumers can read the
      // part's mechanical facts from one place instead of reaching back into
      // props -- which only works for the object form of `cadModel`.
      ...(cadModel?.size ? { size: cadModel.size as never } : {}),
      footprinter_string: footprinterStringForCadComponent,
      show_as_translucent_model: this._parsedProps.showAsTranslucentModel,
    } as any)
    this.cad_component_id = cadComponent.cad_component_id
  }

  private _addCachebustToModelUrl(url?: string): string | undefined {
    if (!url || !url.includes("modelcdn.tscircuit.com")) return url
    const origin = this.root?.getClientOrigin() ?? ""
    return `${url}${
      url.includes("?") ? "&" : "?"
    }cachebust_origin=${encodeURIComponent(origin)}`
  }

  private _getPartsEngineCacheKey(
    source_component: any,
    footprinterString?: string,
  ): string {
    return JSON.stringify({
      ftype: source_component.ftype,
      name: source_component.name,
      manufacturer_part_number: source_component.manufacturer_part_number,
      standard: source_component.standard,
      pin_count: source_component.pin_count,
      footprinterString,
      // The values a parts engine searches by. A field the component does
      // not have is undefined, and JSON.stringify leaves it out of the key.
      resistance: source_component.resistance,
      capacitance: source_component.capacitance,
      max_voltage_rating: source_component.max_voltage_rating,
      max_resistance: source_component.max_resistance,
      inductance: source_component.inductance,
      voltage: source_component.voltage,
      frequency: source_component.frequency,
      load_capacitance: source_component.load_capacitance,
      color: source_component.color,
      transistor_type: source_component.transistor_type,
      mosfet_mode: source_component.mosfet_mode,
      channel_type: source_component.channel_type,
      gender: source_component.gender,
      pitch: source_component.pitch,
      is_right_angle: source_component.is_right_angle,
    })
  }

  protected async _getSupplierPartNumbers(
    partsEngine: any,
    source_component: any,
    footprinterString: string | undefined,
  ) {
    if (this.props.doNotPlace) return {}
    const cacheEngine = this.root?.platform?.localCacheEngine
    const cacheKey = this._getPartsEngineCacheKey(
      source_component,
      footprinterString,
    )
    if (cacheEngine) {
      const cached = await cacheEngine.getItem(cacheKey)
      if (cached) {
        try {
          return JSON.parse(cached)
        } catch {}
      }
    }
    const result = await Promise.resolve(
      partsEngine.findPart({
        sourceComponent: source_component,
        footprinterString,
      }),
    )

    // Validate the result format
    if (typeof result === "string") {
      // Check if it's an HTML error page or "Not found"
      if (result.includes("<!DOCTYPE") || result.includes("<html")) {
        throw new Error(
          `Failed to fetch supplier part numbers: Received HTML response instead of JSON. Response starts with: ${result.substring(0, 100)}`,
        )
      }
      if (result === "Not found") {
        throw new Error(
          `Part not found for ${this.getString()}${footprinterString ? ` with footprint "${footprinterString}"` : ""}`,
        )
      }
      throw new Error(
        `Invalid supplier part numbers format: Expected object but got string: "${result}"`,
      )
    }

    // Validate that result is an object (not array, null, etc.)
    if (!result || Array.isArray(result) || typeof result !== "object") {
      const actualType =
        result === null
          ? "null"
          : Array.isArray(result)
            ? "array"
            : typeof result
      throw new Error(
        `Invalid supplier part numbers format: Expected object but got ${actualType}`,
      )
    }

    const supplierPartNumbers = result

    if (cacheEngine) {
      try {
        await cacheEngine.setItem(cacheKey, JSON.stringify(supplierPartNumbers))
      } catch {}
    }
    return supplierPartNumbers
  }

  doInitialPartsEngineRender(): void {
    if (this.props.doNotPlace) return
    if (this.getInheritedProperty("bomDisabled")) return
    if (this.getInheritedProperty("partsEngineDisabled")) return
    const partsEngine = this.getInheritedProperty("partsEngine")
    if (!partsEngine) return
    const { db } = this.root!

    const source_component = db.source_component.get(this.source_component_id!)
    if (!source_component) return
    if (source_component.supplier_part_numbers) return

    const footprint = this.props.footprint ?? this._getImpliedFootprintString()
    const footprinterString =
      typeof footprint === "string" ? footprint : undefined
    const supplierPartNumbersMaybePromise = this._getSupplierPartNumbers(
      partsEngine,
      source_component,
      footprinterString,
    )

    if (!(supplierPartNumbersMaybePromise instanceof Promise)) {
      db.source_component.update(this.source_component_id!, {
        supplier_part_numbers: supplierPartNumbersMaybePromise,
      })
      return
    }

    this._queueAsyncEffect("get-supplier-part-numbers", async () => {
      await supplierPartNumbersMaybePromise
        .then((supplierPartNumbers) => {
          this._asyncSupplierPartNumbers = supplierPartNumbers
          this._markDirty("PartsEngineRender")
        })
        .catch((error: Error) => {
          this._asyncSupplierPartNumbers = {}
          const warning = source_part_not_found_warning.parse({
            type: "source_part_not_found_warning",
            message: `Failed to fetch supplier part numbers for ${this.getString()}: ${error.message}`,
            source_component_id: this.source_component_id ?? undefined,
            subcircuit_id: this.getSubcircuit()?.subcircuit_id ?? undefined,
            manufacturer_part_number:
              source_component.manufacturer_part_number ?? undefined,
            part_name: source_component.name ?? undefined,
          })
          db.source_part_not_found_warning.insert(warning)
          this._markDirty("PartsEngineRender")
        })
    })
  }

  updatePartsEngineRender(): void {
    if (this.props.doNotPlace) return
    if (this.getInheritedProperty("bomDisabled")) return
    if (this.getInheritedProperty("partsEngineDisabled")) return
    const { db } = this.root!

    const source_component = db.source_component.get(this.source_component_id!)
    if (!source_component) return
    if (source_component.supplier_part_numbers) return

    if (this._asyncSupplierPartNumbers) {
      db.source_component.update(this.source_component_id!, {
        supplier_part_numbers: this._asyncSupplierPartNumbers,
      })
      return
    }
  }

  doInitialMissingManufacturerPartNumberWarning(): void {
    NormalComponent_doInitialMissingManufacturerPartNumberWarning(this)
  }

  updateMissingManufacturerPartNumberWarning(): void {
    this.doInitialMissingManufacturerPartNumberWarning()
  }

  doInitialComponentAvailabilityWarning(): void {
    NormalComponent_doInitialComponentAvailabilityWarning(this)
  }

  updateComponentAvailabilityWarning(): void {
    NormalComponent_doInitialComponentAvailabilityWarning(this, {
      refresh: true,
    })
  }

  doInitialPartOrientationAnalysis(): void {
    NormalComponent_doInitialPartOrientationAnalysis(this)
  }

  updatePartOrientationAnalysis(): void {
    NormalComponent_updatePartOrientationAnalysis(this)
  }

  doInitialSupplierFootprintMismatchWarning(): void {
    NormalComponent_doInitialSupplierFootprintMismatchWarning(this)
  }

  updateSupplierFootprintMismatchWarning(): void {
    this.doInitialSupplierFootprintMismatchWarning()
  }

  doInitialAssignFallbackProps(): void {
    const { _parsedProps: props } = this
    if (props.connections && !this.name) {
      this.fallbackUnassignedName =
        this.getSubcircuit().getNextAvailableName(this)
    }
  }

  doInitialCreateTracesFromProps(): void {
    this._createTracesFromConnectionsProp()
  }

  _createTracesFromConnectionsProp() {
    const { _parsedProps: props } = this

    if (props.connections) {
      for (const [pinName, target] of Object.entries(props.connections)) {
        const targets = Array.isArray(target) ? target : [target]
        for (const targetPath of targets) {
          if (typeof targetPath === "string" && targetPath.trim() === "") {
            if (!this._emptyConnectionTargetPins.includes(pinName)) {
              this._emptyConnectionTargetPins.push(pinName)
            }
            continue
          }
          this.add(
            new Trace({
              from: `.${this.name} > .${pinName}`,
              to: String(targetPath),
            }),
          )
        }
      }
    }
  }

  private _insertEmptyConnectionTargetErrors(): void {
    if (this._emptyConnectionTargetPins.length === 0) return
    const { db } = this.root!
    for (const pinName of this._emptyConnectionTargetPins) {
      db.source_component_misconfigured_error.insert(
        source_component_misconfigured_error.parse({
          type: "source_component_misconfigured_error",
          error_type: "source_component_misconfigured_error",
          message: `${this.getDisplayName()} has an empty connections target for pin "${pinName}". Provide a selector such as ".R1 > .pin1" or "net.VCC", or remove the entry.`,
          source_component_ids: this.source_component_id
            ? [this.source_component_id]
            : [],
        }),
      )
    }
    this._emptyConnectionTargetPins = []
  }

  doInitialSourceDesignRuleChecks(): void {
    NormalComponent_doInitialSourceDesignRuleChecks(this)
    NormalComponent_doInitialSourcePinSpecificationChecks(this)
  }

  updateSourceDesignRuleChecks(): void {
    NormalComponent_doInitialSourcePinSpecificationChecks(this)
  }

  doInitialSourceComponentPropertyValidation(): void {
    this._insertInvalidFootprintPropErrors()
    this._insertEmptyConnectionTargetErrors()
  }

  doInitialValidatePcbCoordinates(): void {
    super.doInitialValidatePcbCoordinates()
    if (this.root?.pcbDisabled) return

    const props = this._parsedProps
    const rawProps = this.props

    const pcbLeftEdgeX =
      typeof rawProps.pcbLeftEdgeX === "string"
        ? rawProps.pcbLeftEdgeX
        : (props.pcbLeftEdgeX ?? rawProps.pcbLeftEdgeX)
    const pcbRightEdgeX =
      typeof rawProps.pcbRightEdgeX === "string"
        ? rawProps.pcbRightEdgeX
        : (props.pcbRightEdgeX ?? rawProps.pcbRightEdgeX)
    const pcbTopEdgeY =
      typeof rawProps.pcbTopEdgeY === "string"
        ? rawProps.pcbTopEdgeY
        : (props.pcbTopEdgeY ?? rawProps.pcbTopEdgeY)
    const pcbBottomEdgeY =
      typeof rawProps.pcbBottomEdgeY === "string"
        ? rawProps.pcbBottomEdgeY
        : (props.pcbBottomEdgeY ?? rawProps.pcbBottomEdgeY)

    const hasExplicitPcbPosition =
      props.pcbX !== undefined ||
      props.pcbY !== undefined ||
      pcbLeftEdgeX !== undefined ||
      pcbRightEdgeX !== undefined ||
      pcbTopEdgeY !== undefined ||
      pcbBottomEdgeY !== undefined
    if (!hasExplicitPcbPosition) return

    if (pcbLeftEdgeX !== undefined) {
      this._validatePcbCoordinateReferences({
        rawValue: pcbLeftEdgeX,
        axis: "pcbX",
        propertyName: "pcbLeftEdgeX",
      })
    }
    if (pcbRightEdgeX !== undefined) {
      this._validatePcbCoordinateReferences({
        rawValue: pcbRightEdgeX,
        axis: "pcbX",
        propertyName: "pcbRightEdgeX",
      })
    }
    if (pcbTopEdgeY !== undefined) {
      this._validatePcbCoordinateReferences({
        rawValue: pcbTopEdgeY,
        axis: "pcbY",
        propertyName: "pcbTopEdgeY",
      })
    }
    if (pcbBottomEdgeY !== undefined) {
      this._validatePcbCoordinateReferences({
        rawValue: pcbBottomEdgeY,
        axis: "pcbY",
        propertyName: "pcbBottomEdgeY",
      })
    }
  }

  doInitialPcbLayout(): void {
    if (this.root?.pcbDisabled) return
    if (!this.pcb_component_id) return

    const { db } = this.root!
    const props = this._parsedProps
    const rawProps = this.props as any

    const pcbLeftEdgeX = props.pcbLeftEdgeX ?? rawProps.pcbLeftEdgeX
    const pcbRightEdgeX = props.pcbRightEdgeX ?? rawProps.pcbRightEdgeX
    const pcbTopEdgeY = props.pcbTopEdgeY ?? rawProps.pcbTopEdgeY
    const pcbBottomEdgeY = props.pcbBottomEdgeY ?? rawProps.pcbBottomEdgeY

    const hasExplicitPcbPosition =
      props.pcbX !== undefined ||
      props.pcbY !== undefined ||
      pcbLeftEdgeX !== undefined ||
      pcbRightEdgeX !== undefined ||
      pcbTopEdgeY !== undefined ||
      pcbBottomEdgeY !== undefined
    if (!hasExplicitPcbPosition) return

    if (pcbLeftEdgeX !== undefined && pcbRightEdgeX !== undefined) {
      throw new Error(
        `${this.componentName} cannot set both pcbLeftEdgeX and pcbRightEdgeX`,
      )
    }

    if (pcbTopEdgeY !== undefined && pcbBottomEdgeY !== undefined) {
      throw new Error(
        `${this.componentName} cannot set both pcbTopEdgeY and pcbBottomEdgeY`,
      )
    }

    const pcbComponent = db.pcb_component.get(this.pcb_component_id)
    const componentWidth = pcbComponent?.width ?? 0
    const componentHeight = pcbComponent?.height ?? 0

    const parentGroup = this.getGroup()
    const positionedRelativeToGroupId = parentGroup?.pcb_group_id ?? undefined

    const positionedRelativeToBoardId = positionedRelativeToGroupId
      ? undefined
      : (this._getBoard()?.pcb_board_id ?? undefined)

    const resolvedPcbX =
      this._resolvedPcbCalcOffsetX ??
      (props.pcbX !== undefined
        ? this._resolvePcbCoordinate(props.pcbX, "pcbX")
        : pcbLeftEdgeX !== undefined
          ? this._resolvePcbCoordinate(pcbLeftEdgeX, "pcbX", {
              propertyName: "pcbLeftEdgeX",
            }) +
            componentWidth / 2
          : pcbRightEdgeX !== undefined
            ? this._resolvePcbCoordinate(pcbRightEdgeX, "pcbX", {
                propertyName: "pcbRightEdgeX",
              }) -
              componentWidth / 2
            : undefined)

    const resolvedPcbY =
      this._resolvedPcbCalcOffsetY ??
      (props.pcbY !== undefined
        ? this._resolvePcbCoordinate(props.pcbY, "pcbY")
        : pcbTopEdgeY !== undefined
          ? this._resolvePcbCoordinate(pcbTopEdgeY, "pcbY", {
              propertyName: "pcbTopEdgeY",
            }) -
            componentHeight / 2
          : pcbBottomEdgeY !== undefined
            ? this._resolvePcbCoordinate(pcbBottomEdgeY, "pcbY", {
                propertyName: "pcbBottomEdgeY",
              }) +
              componentHeight / 2
            : undefined)

    db.pcb_component.update(this.pcb_component_id, {
      position_mode: "relative_to_group_anchor",
      positioned_relative_to_pcb_group_id: positionedRelativeToGroupId,
      positioned_relative_to_pcb_board_id: positionedRelativeToBoardId,
      display_offset_x: formatPcbDisplayOffset(resolvedPcbX),
      display_offset_y: formatPcbDisplayOffset(resolvedPcbY),
    })
  }

  /**
   * Get the minimum flex container size for this component on PCB
   */
  _getMinimumFlexContainerSize() {
    return NormalComponent__getMinimumFlexContainerSize(this)
  }

  /**
   * Reposition this component on the PCB to the specified coordinates
   */
  _repositionOnPcb(position: { x: number; y: number }) {
    return NormalComponent__repositionOnPcb(this, position)
  }

  doInitialSilkscreenOverlapAdjustment() {
    return NormalComponent_doInitialSilkscreenOverlapAdjustment(this)
  }

  /**
   * Returns true if this component has explicit PCB positioning (pcbX or pcbY)
   * and should not be moved by automatic packing/layout algorithms
   */
  isRelativelyPositioned(): boolean {
    const rawProps = this.props as any
    return (
      this._parsedProps.pcbX !== undefined ||
      this._parsedProps.pcbY !== undefined ||
      this._parsedProps.pcbLeftEdgeX !== undefined ||
      this._parsedProps.pcbRightEdgeX !== undefined ||
      this._parsedProps.pcbTopEdgeY !== undefined ||
      this._parsedProps.pcbBottomEdgeY !== undefined ||
      rawProps.pcbLeftEdgeX !== undefined ||
      rawProps.pcbRightEdgeX !== undefined ||
      rawProps.pcbTopEdgeY !== undefined ||
      rawProps.pcbBottomEdgeY !== undefined
    )
  }
}
