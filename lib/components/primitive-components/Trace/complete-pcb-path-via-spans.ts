import type { LayerRef, PcbTraceRoutePoint } from "circuit-json"

/**
 * Complete planar runs between manual vias. These are board-world points in
 * mm (+X right, +Y up, right-handed), already transformed by the path renderer.
 * A via has no trace width or single copper layer. Keep the outer legs compact.
 */
export function completePcbPathViaSpans(
  route: PcbTraceRoutePoint[],
  width: number,
): PcbTraceRoutePoint[] {
  const firstVia = route.findIndex((point) => point.route_type === "via")
  if (firstVia < 0) return route
  const lastVia = route.findLastIndex((point) => point.route_type === "via")
  if (firstVia === lastVia) return route

  const completed: PcbTraceRoutePoint[] = []
  let spanLayer: LayerRef | undefined
  for (const [index, point] of route.entries()) {
    if (point.route_type !== "via") {
      completed.push(point)
      continue
    }

    const { x, y } = point
    const addEndpoint = (
      neighbor: PcbTraceRoutePoint | undefined,
      layer: LayerRef,
    ) => {
      if (
        neighbor?.route_type === "wire" &&
        neighbor.x === x &&
        neighbor.y === y &&
        neighbor.layer === layer
      )
        return
      completed.push({ route_type: "wire", x, y, layer, width })
    }

    // Keep the true incoming layer for contact checks, even if the next
    // via's declared from_layer is different.
    if (spanLayer) addEndpoint(completed.at(-1), spanLayer)
    completed.push(point)
    if (index === lastVia) continue

    spanLayer = point.to_layer as LayerRef
    addEndpoint(route[index + 1], spanLayer)
  }
  return completed
}
