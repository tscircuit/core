import type { LayerRef } from "circuit-json"
import type { SolverName } from "lib/solvers"
import { getViaSpanLayers } from "lib/utils/getViaSpanLayers"
import type { Obstacle } from "lib/utils/obstacles/types"
import type { SimpleRouteJson } from "./SimpleRouteJson"

export function prepareSolverSimpleRouteJson(
  input: SimpleRouteJson,
  solverName: SolverName,
): SimpleRouteJson {
  if (
    !input.traces?.length ||
    solverName === "AutoroutingPipelineSolver9_PreloadedTraceGraph" ||
    solverName === "AutoroutingPipelineSolver9_Networked" ||
    solverName === "AutoroutingPipelineSolver4" ||
    solverName === "AutoroutingPipelineSolver11_Simplification"
  ) {
    return input
  }

  const minDimension = 0.001
  const axisTolerance = 1e-4
  const defaultViaPadDiameter = input.minViaPadDiameter ?? 0.6
  const traceObstacles: Obstacle[] = []

  for (const [traceIndex, trace] of input.traces.entries()) {
    const sourceTraceId = Reflect.get(trace, "source_trace_id")
    const connectedTo = [
      ...new Set(
        [
          ...(trace.connectsTo ?? []),
          ...(typeof sourceTraceId === "string" ? [sourceTraceId] : []),
          trace.pcb_trace_id,
          trace.connection_name,
        ].filter((id): id is string => Boolean(id)),
      ),
    ]

    for (let pointIndex = 0; pointIndex < trace.route.length; pointIndex++) {
      const point = trace.route[pointIndex]!
      if (point.route_type === "via") {
        const viaDiameter = Math.max(
          point.via_diameter ?? defaultViaPadDiameter,
          minDimension,
        )
        traceObstacles.push({
          obstacleId: `preserved_trace_${trace.pcb_trace_id}_${traceIndex}_${pointIndex}_via`,
          type: "rect",
          layers: getViaSpanLayers({
            fromLayer: point.from_layer as LayerRef,
            toLayer: point.to_layer as LayerRef,
            layerCount: input.layerCount,
          }),
          center: { x: point.x, y: point.y },
          width: viaDiameter,
          height: viaDiameter,
          connectedTo,
        })
        continue
      }

      if (point.route_type === "through_obstacle") {
        const dx = point.end.x - point.start.x
        const dy = point.end.y - point.start.y
        const length = Math.hypot(dx, dy)
        if (length <= minDimension) continue
        const wireWidth = Math.max(point.width, minDimension)
        const isHorizontal = Math.abs(dy) < axisTolerance
        const isVertical = Math.abs(dx) < axisTolerance
        traceObstacles.push({
          obstacleId: `preserved_trace_${trace.pcb_trace_id}_${traceIndex}_${pointIndex}_through`,
          type: "rect",
          layers: getViaSpanLayers({
            fromLayer: point.from_layer as LayerRef,
            toLayer: point.to_layer as LayerRef,
            layerCount: input.layerCount,
          }),
          center: {
            x: (point.start.x + point.end.x) / 2,
            y: (point.start.y + point.end.y) / 2,
          },
          width: isVertical ? wireWidth : length,
          height: isHorizontal ? wireWidth : isVertical ? length : wireWidth,
          ...(!isHorizontal && !isVertical
            ? { ccwRotationDegrees: (Math.atan2(dy, dx) * 180) / Math.PI }
            : {}),
          connectedTo,
        })
      }
    }

    for (
      let pointIndex = 0;
      pointIndex < trace.route.length - 1;
      pointIndex++
    ) {
      const start = trace.route[pointIndex]!
      const end = trace.route[pointIndex + 1]!
      if (
        start.route_type !== "wire" ||
        end.route_type !== "wire" ||
        start.layer !== end.layer
      ) {
        continue
      }
      const dx = end.x - start.x
      const dy = end.y - start.y
      const length = Math.hypot(dx, dy)
      if (length <= minDimension) continue
      const wireWidth = Math.max(start.width, minDimension)
      const isHorizontal = Math.abs(dy) < axisTolerance
      const isVertical = Math.abs(dx) < axisTolerance
      traceObstacles.push({
        obstacleId: `preserved_trace_${trace.pcb_trace_id}_${traceIndex}_${pointIndex}_wire`,
        type: "rect",
        layers: [start.layer],
        center: {
          x: (start.x + end.x) / 2,
          y: (start.y + end.y) / 2,
        },
        width: isVertical ? wireWidth : length,
        height: isHorizontal ? wireWidth : isVertical ? length : wireWidth,
        ...(!isHorizontal && !isVertical
          ? { ccwRotationDegrees: (Math.atan2(dy, dx) * 180) / Math.PI }
          : {}),
        connectedTo,
      })
    }
  }

  if (traceObstacles.length === 0) return input

  return {
    ...input,
    obstacles: [...input.obstacles, ...traceObstacles],
  }
}
