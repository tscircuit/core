import { expect, test } from "bun:test"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("bus_lanes routes bottom SMD pads to a through-hole header without vias", async () => {
  const { circuit } = getTestFixture()
  circuit.add(
    <board width="16mm" height="10mm">
      <resistor
        name="R1"
        resistance="1k"
        footprint="0402"
        layer="bottom"
        pcbX={-4}
        pcbY={-1.27}
      />
      <resistor
        name="R2"
        resistance="1k"
        footprint="0402"
        layer="bottom"
        pcbX={-4}
        pcbY={1.27}
      />
      <pinheader
        name="J1"
        pinCount={2}
        pitch="2.54mm"
        pcbX={4}
        pcbY={0}
        pcbRotation={90}
      />
      <trace name="DATA0" from=".R1 > .pin2" to=".J1 > .pin1" />
      <trace name="DATA1" from=".R2 > .pin2" to=".J1 > .pin2" />
      <autoroutingphase
        name="LANES"
        phaseIndex={0}
        autorouter="bus_lanes"
        connections={["R1.pin2", "R2.pin2"]}
      />
      <bus
        name="DATA"
        connections={["DATA0", "DATA1"]}
        maxLengthSkew="0.1mm"
        pcbTraceWidth="0.15mm"
      />
    </board>,
  )
  await circuit.renderUntilSettled()

  const circuitJson = circuit.getCircuitJson()
  expect(circuitJson.filter((e) => e.type.endsWith("_error"))).toEqual([])

  const pcbTraces = circuit.db.pcb_trace.list()
  expect(pcbTraces).toHaveLength(2)
  expect(circuit.db.pcb_via.list()).toHaveLength(0)

  for (const trace of pcbTraces) {
    const wireLayers = new Set(
      trace.route
        .filter((segment) => segment.route_type === "wire")
        .map((segment) => segment.layer),
    )
    expect(trace.route.some((segment) => segment.route_type === "via")).toBe(
      false,
    )
    expect([...wireLayers]).toEqual(["bottom"])
  }
})
