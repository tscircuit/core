import { expect, test } from "bun:test"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("a via without pcb_trace_id on an imported trace's via point is not inflated twice", async () => {
  const { circuit: source } = getTestFixture()
  source.add(
    <board width={12} height={8} routeRemaining={false}>
      <resistor name="R1" resistance="1k" footprint="0402" pcbX={-3} />
      <resistor name="R2" resistance="1k" footprint="0402" pcbX={3} />
      <trace
        from=".R1 > .pin2"
        to=".R2 > .pin1"
        pcbPath={[{ x: 0, y: 0, via: true, toLayer: "bottom" }]}
      />
    </board>,
  )
  await source.renderUntilSettled()
  expect(source.db.pcb_via.list()).toHaveLength(1)

  // kicad-to-circuit-json emits board vias as standalone pcb_via elements
  // (no pcb_trace_id) at the trace's via route point
  const circuitJson = source
    .getCircuitJson()
    .map((elm) =>
      elm.type === "pcb_via" ? { ...elm, pcb_trace_id: undefined } : elm,
    )

  const { circuit } = getTestFixture()
  circuit.add(<board circuitJson={circuitJson} routeRemaining={false} />)
  await circuit.renderUntilSettled()

  expect(circuit.db.pcb_via.list()).toHaveLength(1)
})
