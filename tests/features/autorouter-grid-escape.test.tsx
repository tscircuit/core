import { expect, test } from "bun:test"
import { createAutoroutingPhaseIoStack } from "tests/fixtures/create-autorouting-phase-io-stack"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

// A 0.5 mm pitch ball grid: a 0.1 mm trace does not fit between two rows of
// balls, so the centre balls leave through vias between the balls, and the
// ground ball drops to its plane the same way.
test("grid_escape routes a fine-pitch ball grid through vias between its balls", async () => {
  const { circuit } = getTestFixture()
  const autoroutingPhaseIoStack = createAutoroutingPhaseIoStack(circuit)
  circuit.add(
    <board
      width="12mm"
      height="8mm"
      layers={4}
      minTraceWidth="0.1mm"
      defaultTraceWidth="0.1mm"
      minTraceToPadEdgeClearance="0.09mm"
      minViaEdgeToPadEdgeClearance="0.09mm"
      minViaHoleDiameter="0.15mm"
      minViaPadDiameter="0.28mm"
    >
      <autoroutingphase
        autorouter={"grid_escape" as any}
        fanoutRoutingLayers={["top", "bottom"]}
        fanoutPourNetMap={{ inner1: "GND" }}
      />
      <chip name="U1" footprint="bga36_grid6x6_p0.5mm_pad0.23mm_circularpads" />
      <resistor
        name="R1"
        resistance="1k"
        footprint="0402"
        pcbX={4.5}
        pcbY={1}
      />
      <resistor
        name="R2"
        resistance="1k"
        footprint="0402"
        pcbX={4.5}
        pcbY={-1}
      />
      <trace name="GND_B2" from=".U1 > .pin8" to="net.GND" />
      <trace name="SIGNAL_A" from=".U1 > .pin15" to=".R1 > .pin1" />
      <trace name="SIGNAL_B" from=".U1 > .pin16" to=".R1 > .pin2" />
      <trace name="SIGNAL_C" from=".U1 > .pin21" to=".R2 > .pin1" />
      <trace name="SIGNAL_D" from=".U1 > .pin22" to=".R2 > .pin2" />
    </board>,
  )

  await circuit.renderUntilSettled()

  expect(circuit.db.pcb_autorouting_error.list()).toEqual([])
  expect(circuit.db.pcb_trace_error.list()).toEqual([])
  expect(circuit.db.pcb_pad_trace_clearance_error.list()).toEqual([])
  expect(circuit.db.pcb_via_clearance_error.list()).toEqual([])

  // The escape completes every connection, so its follow-up router gets none.
  expect(
    autoroutingPhaseIoStack[0]!.endSimpleRouteJson!.connections,
  ).toHaveLength(0)
  const vias = circuit.db.pcb_via.list()
  expect(vias.filter((via) => via.to_layer === "inner1")).toHaveLength(1)
  expect(vias.some((via) => via.to_layer === "bottom")).toBe(true)

  expect(circuit).toMatchPcbSnapshot(import.meta.path)
})
