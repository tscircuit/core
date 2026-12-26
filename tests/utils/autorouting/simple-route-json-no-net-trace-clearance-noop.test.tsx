import { expect, test } from "bun:test"
import { getSimpleRouteJsonFromCircuitJson } from "lib/utils/autorouting/getSimpleRouteJsonFromCircuitJson"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("SRJ omits minTraceClearance keys when no net declares minTraceClearance", async () => {
  const { circuit } = getTestFixture()

  circuit.add(
    <board width="20mm" height="10mm" routingDisabled>
      <net name="SIG" />
      <resistor name="R1" resistance="1k" footprint="0402" pcbX={-4} pcbY={0} />
      <resistor name="R2" resistance="1k" footprint="0402" pcbX={4} pcbY={0} />
      <trace from=".R1 > .pin2" to="net.SIG" />
      <trace from=".R2 > .pin1" to="net.SIG" />
    </board>,
  )

  await circuit.renderUntilSettled()

  const circuitJson = circuit.getCircuitJson()
  const boardSubcircuitId = circuit.db.source_group.list()[0]!.subcircuit_id!
  const { simpleRouteJson } = getSimpleRouteJsonFromCircuitJson({
    circuitJson,
    subcircuit_id: boardSubcircuitId,
  })

  expect(simpleRouteJson.connections.length).toBeGreaterThan(0)
  for (const conn of simpleRouteJson.connections) {
    expect("minTraceClearance" in conn).toBe(false)
  }
  for (const obs of simpleRouteJson.obstacles) {
    expect("minTraceClearance" in obs).toBe(false)
  }
  for (const trace of simpleRouteJson.traces ?? []) {
    expect("minTraceClearance" in trace).toBe(false)
  }
})
