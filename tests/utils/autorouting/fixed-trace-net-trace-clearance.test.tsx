import { expect, test } from "bun:test"
import { getSimpleRouteJsonFromCircuitJson } from "lib/utils/autorouting/getSimpleRouteJsonFromCircuitJson"
import { withFixedTraces } from "lib/utils/autorouting/with-fixed-traces"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("manual pcbPath traces and withFixedTraces preserve per-net minTraceClearance", async () => {
  const { circuit } = getTestFixture()

  circuit.add(
    <board width="20mm" height="12mm" routingDisabled>
      <net name="HV" minTraceClearance="0.3mm" />
      <resistor name="R1" resistance="1k" footprint="0402" pcbX={-5} pcbY={2} />
      <resistor name="R2" resistance="1k" footprint="0402" pcbX={5} pcbY={2} />
      <resistor
        name="R3"
        resistance="1k"
        footprint="0402"
        pcbX={-5}
        pcbY={-2}
      />
      <resistor name="R4" resistance="1k" footprint="0402" pcbX={5} pcbY={-2} />
      <trace
        from=".R1 > .pin2"
        to=".R2 > .pin1"
        pcbPath={[
          { x: -3, y: 2 },
          { x: 3, y: 2 },
        ]}
      />
      <trace from=".R1 > .pin2" to="net.HV" />
      <trace from=".R3 > .pin2" to=".R4 > .pin1" />
    </board>,
  )

  await circuit.renderUntilSettled()

  const circuitJson = circuit.getCircuitJson()
  const { simpleRouteJson } = getSimpleRouteJsonFromCircuitJson({
    circuitJson,
  })

  expect(simpleRouteJson.traces?.length).toBeGreaterThanOrEqual(1)
  const manualTrace = simpleRouteJson.traces![0]!
  expect(manualTrace.minTraceClearance).toBeCloseTo(0.3, 6)

  // Verify withFixedTraces backfills minTraceClearance even when a solver
  // output trace omits it and only carries connection_name.
  const strippedTrace = {
    type: "pcb_trace" as const,
    pcb_trace_id: manualTrace.pcb_trace_id,
    connection_name: manualTrace.connection_name,
    route: manualTrace.route,
  }
  const fixedSrj = withFixedTraces(
    {
      ...simpleRouteJson,
      traces: [strippedTrace],
    },
    new Set([manualTrace.pcb_trace_id]),
  )

  expect(fixedSrj.traces?.[0]?.isFixed).toBe(true)
  expect(fixedSrj.traces?.[0]?.minTraceClearance).toBeCloseTo(0.3, 6)
})
