import { expect, test } from "bun:test"
import type { PcbTrace } from "circuit-json"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("plane fanout joins owned fixed copper without changing its route", async () => {
  const { circuit } = getTestFixture()
  let existingTrace: PcbTrace | undefined
  circuit.on("autorouting:start", () => {
    existingTrace = structuredClone(circuit.db.pcb_trace.list()[0])
  })
  circuit.add(
    <board
      width={12}
      height={8}
      layers={4}
      routeRemaining={false}
      minTraceWidth={0.08}
      minTraceToPadEdgeClearance={0.1}
      minViaEdgeToPadEdgeClearance={0.1}
      minViaPadDiameter={0.35}
      minViaHoleDiameter={0.15}
      isViaInPadAllowed={false}
    >
      <capacitor
        name="C1"
        capacitance="100nF"
        footprint="0805"
        pcbX={-1}
        pcbY={0}
      />
      <capacitor
        name="C2"
        capacitance="100nF"
        footprint="0805"
        pcbX={3}
        pcbY={0}
      />
      <net
        name="GND"
        isGroundNet
        connectsTo={[".C1 > .pin1", ".C2 > .pin1"]}
        routingPhaseIndex={null}
      />
      <trace
        name="EXISTING_GROUND"
        from=".C1 > .pin1"
        to=".C2 > .pin1"
        thickness={0.25}
        pcbPath={[
          { x: -2, y: -1.5 },
          { x: 1, y: -1.5 },
        ]}
      />
      <autoroutingphase
        name="PLANE_ESCAPE"
        phaseIndex={0}
        autorouter="fanout"
        fanoutPourNetMap={{ inner1: "GND" }}
        fanoutRoutingLayers={["inner1", "inner2"]}
      />
      <trace
        name="GROUND_ESCAPE"
        from=".C1 > .pin1"
        to="net.GND"
        thickness={0.25}
        routingPhaseIndex={0}
      />
      <copperpour layer="inner1" connectsTo="net.GND" />
      <pcbnotetext
        pcbY={2.5}
        fontSize={0.45}
        text="Fixed GND trace + plated plane escape"
      />
    </board>,
  )
  await circuit.renderUntilSettled()
  expect(circuit.db.pcb_autorouting_error.list()).toEqual([])
  expect(circuit.db.pcb_trace_error.list()).toEqual([])
  expect(circuit.db.pcb_via_clearance_error.list()).toEqual([])
  expect(circuit.db.pcb_via.list()).toHaveLength(1)
  expect(circuit.db.pcb_via.list()[0]!.layers).toEqual([
    "top",
    "inner1",
    "inner2",
    "bottom",
  ])
  expect(circuit.db.pcb_trace.get(existingTrace!.pcb_trace_id)!.route).toEqual(
    existingTrace!.route,
  )
  expect(
    circuit.db.pcb_trace.get(existingTrace!.pcb_trace_id)!.source_trace_id,
  ).toBe(existingTrace!.source_trace_id)
  await expect(circuit).toMatchPcbSnapshot(import.meta.path)
})
