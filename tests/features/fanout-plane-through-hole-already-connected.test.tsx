import { expect, test } from "bun:test"
import { getTestFixture } from "tests/fixtures/get-test-fixture"
import { getSimpleRouteJsonFromCircuitJson } from "lib/utils/autorouting/getSimpleRouteJsonFromCircuitJson"

test("a plated ground terminal already spanning its plane needs no extra via", async () => {
  const { circuit } = getTestFixture()
  circuit.add(
    <board width={8} height={8} layers={4}>
      <pinheader name="J1" pinCount={1} />
      <trace name="GROUND_HEADER" from=".J1 > .pin1" to="net.GND" />
      <copperpour layer="inner1" connectsTo="net.GND" unbroken />
      <autoroutingphase
        autorouter="fanout"
        fanoutPourNetMap={{ inner1: "GND" }}
      />
      <pcbnotetext
        pcbX={0}
        pcbY={-3}
        fontSize={0.25}
        text="Ground header reaches inner1 through its own plated hole"
      />
    </board>,
  )
  await circuit.renderUntilSettled()
  expect(circuit.db.pcb_autorouting_error.list()).toEqual([])
  expect(circuit.db.pcb_via.list()).toHaveLength(0)
  expect(circuit.db.pcb_plated_hole.list()[0]!.layers).toContain("inner1")
  expect(circuit.db.pcb_trace_error.list()).toEqual([])
  const { simpleRouteJson } = getSimpleRouteJsonFromCircuitJson({
    circuitJson: circuit.getCircuitJson(),
    fanoutPourNetMap: { inner1: "GND" },
  })
  expect(simpleRouteJson.connections).toHaveLength(0)
  expect(simpleRouteJson.buses ?? []).toHaveLength(0)
  expect(circuit).toMatchPcbSnapshot(import.meta.path)
})
