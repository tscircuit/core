import { expect, test } from "bun:test"
import { segmentToSegmentMinDistance } from "@tscircuit/math-utils"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("a trace clearance moves neighboring copper without widening the trace", async () => {
  const { circuit } = getTestFixture()
  circuit.add(
    <board
      layers={1}
      width={14}
      height={8}
      minTraceWidth="0.2mm"
      minTraceToPadEdgeClearance="0.1mm"
      autorouter="auto_local"
      autorouterVersion="beta_pipeline9"
    >
      <pcbnotetext
        pcbY={2.8}
        fontSize={0.5}
        text="HV requires a 0.5 mm edge gap"
      />
      <testpoint
        name="TP1"
        pcbX={-5}
        pcbY={0.4}
        footprintVariant="pad"
        padDiameter="0.4mm"
      />
      <testpoint
        name="TP2"
        pcbX={5}
        pcbY={0.4}
        footprintVariant="pad"
        padDiameter="0.4mm"
      />
      <testpoint
        name="TP3"
        pcbX={-1}
        pcbY={0}
        footprintVariant="pad"
        padDiameter="0.4mm"
      />
      <testpoint
        name="TP4"
        pcbX={1}
        pcbY={0}
        footprintVariant="pad"
        padDiameter="0.4mm"
      />
      <trace
        name="HV"
        from="TP3.pin1"
        to="TP4.pin1"
        width="0.2mm"
        minTraceClearance="0.5mm"
      />
      <trace name="signal" from="TP1.pin1" to="TP2.pin1" />
    </board>,
  )
  await circuit.renderUntilSettled()
  const json = circuit.getCircuitJson()
  const traces = json.filter((element) => element.type === "pcb_trace")
  expect(traces).toHaveLength(2)
  const segments = traces.map((trace) =>
    trace.route.flatMap((end, index, route) => {
      const start = route[index - 1]
      if (start?.route_type !== "wire" || end.route_type !== "wire") return []
      return [{ start, end }]
    }),
  )
  let gap = Infinity
  for (const a of segments[0]!) {
    for (const b of segments[1]!) {
      if (a.start.layer !== b.start.layer) continue
      expect(a.start.width).toBe(0.2)
      expect(b.start.width).toBe(0.2)
      gap = Math.min(
        gap,
        segmentToSegmentMinDistance(a.start, a.end, b.start, b.end) -
          a.start.width / 2 -
          b.start.width / 2,
      )
    }
  }
  expect(Number.isFinite(gap)).toBe(true)
  expect(gap).toBeGreaterThanOrEqual(0.5 - 1e-6)
  await expect(circuit).toMatchPcbSnapshot(import.meta.path)
})
