import type { LayerRef } from "circuit-json"

/**
 * All copper layers a drilled via physically crosses between fromLayer and
 * toLayer (inclusive), in from→to order, for a board with `layerCount`
 * copper layers.
 *
 * A via barrel passes through every layer between its end layers, so
 * `pcb_via.layers` must list the intermediate inner layers too — copper pour
 * solvers and DRC rely on it to bond (same net) or antipad (foreign net) the
 * via on each plane it crosses. Listing only `[fromLayer, toLayer]` makes
 * inner planes flood solid over foreign via barrels.
 *
 * Falls back to `[fromLayer, toLayer]` when either layer is not part of the
 * stack implied by `layerCount` (e.g. an inner layer name on a 2-layer board).
 */
export const getViaSpanLayers = ({
  fromLayer,
  toLayer,
  layerCount,
}: {
  fromLayer: LayerRef
  toLayer: LayerRef
  layerCount: number
}): LayerRef[] => {
  if (fromLayer === toLayer) return [fromLayer]
  if (!Number.isFinite(layerCount) || layerCount <= 1) {
    return [fromLayer, toLayer]
  }
  const safeLayerCount = Math.floor(layerCount)
  const stack: LayerRef[] = ["top"]
  for (let i = 1; i <= safeLayerCount - 2; i++) {
    stack.push(`inner${i}` as LayerRef)
  }
  stack.push("bottom")
  const fromIndex = stack.indexOf(fromLayer)
  const toIndex = stack.indexOf(toLayer)
  if (fromIndex === -1 || toIndex === -1) return [fromLayer, toLayer]
  return fromIndex <= toIndex
    ? stack.slice(fromIndex, toIndex + 1)
    : stack.slice(toIndex, fromIndex + 1).reverse()
}

export const getViaBoardLayers = (layerCount: number): LayerRef[] => {
  if (!Number.isFinite(layerCount) || layerCount <= 1) return ["top"]
  return getViaSpanLayers({
    fromLayer: "top",
    toLayer: "bottom",
    layerCount,
  })
}

/**
 * Physical copper layers occupied by an autorouter-generated via.
 *
 * `fromLayer` and `toLayer` describe the logical trace transition. Unless the
 * board explicitly permits blind or buried vias, the drilled barrel spans the
 * complete board stack independently of that logical transition.
 */
export const getAutoroutedViaLayers = ({
  fromLayer,
  toLayer,
  layerCount,
  allowBlindAndBuriedVias = false,
  physicalLayers,
}: {
  fromLayer: LayerRef
  toLayer: LayerRef
  layerCount: number
  allowBlindAndBuriedVias?: boolean
  physicalLayers?: readonly LayerRef[]
}): LayerRef[] => {
  const boardLayers = getViaBoardLayers(layerCount)
  if (!allowBlindAndBuriedVias) return boardLayers

  if (physicalLayers?.length) {
    const physicalLayerSet = new Set(physicalLayers)
    const occupiedBoardLayers = boardLayers.filter((layer) =>
      physicalLayerSet.has(layer),
    )
    if (occupiedBoardLayers.length > 0) {
      const firstOccupiedIndex = boardLayers.indexOf(occupiedBoardLayers[0]!)
      const lastOccupiedIndex = boardLayers.indexOf(
        occupiedBoardLayers[occupiedBoardLayers.length - 1]!,
      )
      const contiguousPhysicalSpan = boardLayers.slice(
        firstOccupiedIndex,
        lastOccupiedIndex + 1,
      )
      if (
        physicalLayerSet.has(fromLayer) &&
        physicalLayerSet.has(toLayer) &&
        physicalLayerSet.size === contiguousPhysicalSpan.length &&
        contiguousPhysicalSpan.every((layer) => physicalLayerSet.has(layer))
      ) {
        return contiguousPhysicalSpan
      }
    }
  }

  return getViaSpanLayers({ fromLayer, toLayer, layerCount })
}

/**
 * Copper layers ordered by routing preference. Outer layers retain their
 * historical priority, followed by inner layers from top to bottom.
 */
export const getBoardAvailableLayers = (layerCount: number): LayerRef[] => {
  const physicalLayerStack = getViaBoardLayers(layerCount)
  if (physicalLayerStack.length <= 1) return physicalLayerStack

  return [
    physicalLayerStack[0],
    physicalLayerStack[physicalLayerStack.length - 1],
    ...physicalLayerStack.slice(1, -1),
  ]
}
