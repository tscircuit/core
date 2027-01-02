import { expect, test } from "bun:test"
import { getFullConnectivityMapFromCircuitJson } from "circuit-json-to-connectivity-map"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("an unnamed standalone plated hole connects to a net and a component port", async () => {
  const { circuit } = getTestFixture()
  circuit.add(
    <board width={12} height={8}>
      <group name="mount">
        <platedhole
          shape="circle"
          holeDiameter={1}
          outerDiameter={2}
          pcbX={3}
          connectsTo={["net.GND", ".TP1 > .pin1"]}
        />
      </group>
      <testpoint name="TP1" footprintVariant="pad" padDiameter={1} pcbX={-3} />
    </board>,
  )

  await circuit.renderUntilSettled()

  const [hole] = circuit.db.pcb_plated_hole.list()
  const [ground] = circuit.db.source_net.list()
  const [pad] = circuit.db.pcb_smtpad.list()
  const connectivity = getFullConnectivityMapFromCircuitJson(
    circuit.db.toArray(),
  )
  expect(
    connectivity.areIdsConnected(hole.pcb_plated_hole_id, ground.source_net_id),
  ).toBe(true)
  expect(
    connectivity.areIdsConnected(hole.pcb_plated_hole_id, pad.pcb_smtpad_id),
  ).toBe(true)
})
