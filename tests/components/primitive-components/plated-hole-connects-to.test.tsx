import { expect, test } from "bun:test"
import { getFullConnectivityMapFromCircuitJson } from "circuit-json-to-connectivity-map"
import { convertCircuitJsonToReadableNetlist } from "circuit-json-to-readable-netlist"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("a standalone plated hole joins its net and copper pour", async () => {
  const { circuit } = getTestFixture()
  circuit.add(
    <board width="20mm" height="12mm">
      <testpoint
        name="TP1"
        footprintVariant="pad"
        padDiameter="1mm"
        pcbX={-6}
        connections={{ pin1: "net.GND" }}
      />
      <platedhole
        name="MH1"
        shape="circle"
        holeDiameter="3.2mm"
        outerDiameter="6mm"
        pcbX={4}
        connectsTo="net.GND"
      />
      <copperpour connectsTo="net.GND" layer="top" useThermalReliefs={false} />
    </board>,
  )

  await circuit.renderUntilSettled()

  const [hole] = circuit.db.pcb_plated_hole.list()
  const [ground] = circuit.db.source_net.list()
  expect(hole.pcb_port_id).toBeDefined()
  const circuitJson = circuit.db.toArray()
  const connectivity = getFullConnectivityMapFromCircuitJson(circuitJson)
  expect(
    connectivity.areIdsConnected(hole.pcb_plated_hole_id, ground.source_net_id),
  ).toBe(true)
  expect(convertCircuitJsonToReadableNetlist(circuitJson)).toContain(
    "MH1\n- pin1: NETS(GND)",
  )
  expect(circuit.db.pcb_copper_pour.list()).toMatchObject([
    {
      source_net_id: ground.source_net_id,
      brep_shape: { inner_rings: [] },
    },
  ])
  await expect(circuit).toMatchPcbSnapshot(import.meta.path)
})
