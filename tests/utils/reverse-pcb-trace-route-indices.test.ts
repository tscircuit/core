import { expect, test } from "bun:test"
import { getReversedPcbTraceRouteIndices } from "../../lib/utils/reverse-pcb-trace-route"

test("reversing a route keeps coupling and curve labels on the same vertices", () => {
  const trace = {
    coupledSection: [5, 7] as [number, number],
    curvedSegments: [3, 8],
  }
  expect(
    getReversedPcbTraceRouteIndices({ routePointCount: 14, trace }),
  ).toEqual({ coupledSection: [6, 8], curvedSegments: [6, 11] })
  expect(trace).toEqual({ coupledSection: [5, 7], curvedSegments: [3, 8] })
})
