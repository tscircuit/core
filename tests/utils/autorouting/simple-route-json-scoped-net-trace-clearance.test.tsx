import { expect, test } from "bun:test"
import { getSimpleRouteJsonFromCircuitJson } from "lib/utils/autorouting/getSimpleRouteJsonFromCircuitJson"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("SRJ isolates same-name nets across subcircuits and inherits exposed parent net minTraceClearance", async () => {
  const { circuit } = getTestFixture()

  circuit.add(
    <board width="32mm" height="16mm" routingDisabled>
      <net name="PARENT_HV" minTraceClearance="0.4mm" />
      <group name="G_EXPOSED" subcircuit pcbX={-8} pcbY={0} routingDisabled>
        <resistor
          name="R1"
          resistance="1k"
          footprint="0402"
          pcbX={-2}
          pcbY={0}
        />
        <resistor
          name="R2"
          resistance="1k"
          footprint="0402"
          pcbX={2}
          pcbY={0}
        />
        <trace from=".R1 > .pin1" to=".R2 > .pin1" />
      </group>
      <group name="G_LOCAL" subcircuit pcbX={8} pcbY={0} routingDisabled>
        <net name="SIG" />
        <resistor
          name="R3"
          resistance="1k"
          footprint="0402"
          pcbX={-2}
          pcbY={0}
        />
        <resistor
          name="R4"
          resistance="1k"
          footprint="0402"
          pcbX={2}
          pcbY={0}
        />
        <trace from=".R3 > .pin1" to="net.SIG" />
        <trace from=".R4 > .pin1" to="net.SIG" />
      </group>
      <net name="SIG" minTraceClearance="0.5mm" />
      <trace from=".G_EXPOSED > .R1 > .pin1" to="net.PARENT_HV" />
    </board>,
  )

  await circuit.renderUntilSettled()

  const circuitJson = circuit.getCircuitJson()
  const exposedSubcircuitId = circuit.db.source_group.getWhere({
    name: "G_EXPOSED",
  })!.subcircuit_id!
  const localSubcircuitId = circuit.db.source_group.getWhere({
    name: "G_LOCAL",
  })!.subcircuit_id!

  const exposedSrj = getSimpleRouteJsonFromCircuitJson({
    circuitJson,
    subcircuit_id: exposedSubcircuitId,
  }).simpleRouteJson
  const localSrj = getSimpleRouteJsonFromCircuitJson({
    circuitJson,
    subcircuit_id: localSubcircuitId,
  }).simpleRouteJson

  expect(exposedSrj.connections).toHaveLength(1)
  expect(exposedSrj.connections[0]?.minTraceClearance).toBeCloseTo(0.4, 6)

  expect(localSrj.connections).toHaveLength(1)
  expect(localSrj.connections[0]?.minTraceClearance).toBeUndefined()
  expect("minTraceClearance" in localSrj.connections[0]!).toBe(false)
})
