import type { PartsEngine } from "@tscircuit/props"

type FindPartParams = Parameters<PartsEngine["findPart"]>[0]

const PARTS_ENGINE_CACHE_KEY_PREFIX = "parts-engine-find-part:v1:"

/**
 * Fields of a source component that point at other elements of the same
 * build: the component's own id, its group, its subcircuit and its ports.
 * They are renumbered when something else in the circuit changes, and a parts
 * engine is not given the elements they point at, so they say nothing about
 * which part to pick.
 */
const BUILD_REFERENCE_FIELDS = new Set([
  "source_component_id",
  "source_group_id",
  "subcircuit_id",
  "internally_connected_source_port_ids",
])

/**
 * Cache key for a `partsEngine.findPart` call.
 *
 * The key is made from the params `findPart` is called with, so everything a
 * parts engine can search by (resistance, capacitance, max_voltage_rating,
 * color, ...) is part of the key without being listed here. Only
 * BUILD_REFERENCE_FIELDS are left out: a field that is wrongly kept costs a
 * cache miss, a field that is wrongly left out returns a part that was found
 * for other values.
 */
export const getPartsEngineCacheKey = ({
  sourceComponent,
  ...otherParams
}: FindPartParams): string =>
  `${PARTS_ENGINE_CACHE_KEY_PREFIX}${JSON.stringify({
    sourceComponent: Object.fromEntries(
      Object.entries(sourceComponent).filter(
        ([field]) => !BUILD_REFERENCE_FIELDS.has(field),
      ),
    ),
    ...otherParams,
  })}`
