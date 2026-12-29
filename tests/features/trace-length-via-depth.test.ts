import { expect, test } from "bun:test"
import type { PcbTrace } from "circuit-json"
import { getTraceLength } from "lib/components/primitive-components/Trace/trace-utils/compute-trace-length"

test("a trace returning from an inner layer counts only barrel travel to that layer", () => {
  const route: PcbTrace["route"] = [
    { route_type: "wire", layer: "top", x: 0, y: 0, width: 0.12 },
    {
      route_type: "via",
      x: 1,
      y: 0,
      from_layer: "top",
      to_layer: "inner1",
      outer_diameter: 0.45,
    },
    { route_type: "wire", layer: "inner1", x: 1, y: 0, width: 0.12 },
    { route_type: "wire", layer: "inner1", x: 5, y: 0, width: 0.12 },
    {
      route_type: "via",
      x: 5,
      y: 0,
      from_layer: "inner1",
      to_layer: "top",
      outer_diameter: 0.45,
    },
    { route_type: "wire", layer: "top", x: 6, y: 0, width: 0.12 },
  ]
  expect(getTraceLength(route, { top: 0.025, inner1: 0.175 })).toBeCloseTo(
    6.3,
    8,
  )
  expect(getTraceLength(route)).toBeCloseTo(9.2, 8)
})
