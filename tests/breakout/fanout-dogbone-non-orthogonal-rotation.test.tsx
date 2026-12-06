import { expect, test } from "bun:test"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("dogbone fanout succeeds for non-90-degree pcbRotation angles (#5809)", async () => {
  for (const rotation of [5, 30, 45, 135]) {
    const { circuit } = getTestFixture()
    circuit.add(
      <board
        width={14}
        height={14}
        layers={4}
        routeRemaining={false}
        minTraceWidth={0.1}
        minViaPadDiameter={0.4}
        minViaHoleDiameter={0.15}
      >
        <fanout autorouter="dogbone" fanoutRoutingLayers={["inner2"]}>
          <chip
            name="U1"
            footprint="bga36_grid6x6_p1mm_w6mm_h6mm_pad0.5mm_circularpads"
            pcbRotation={rotation}
            connections={{
              pin1: "net.DATA0",
              pin6: "net.DATA1",
              pin8: "net.VCC",
              pin15: "net.GND",
              pin22: "net.CLOCK",
              pin29: "net.ENABLE",
              pin31: "net.DATA2",
              pin36: "net.DATA3",
            }}
          />
        </fanout>
      </board>,
    )

    await circuit.renderUntilSettled()

    const errors = circuit
      .getCircuitJson()
      .filter((element) => element.type.endsWith("_error"))
    expect(errors).toEqual([])

    const vias = circuit.db.pcb_via.list()
    expect(vias).toHaveLength(8)

    const traces = circuit.db.pcb_trace.list()
    expect(traces).toHaveLength(8)

    // Verify each dogbone starts at its exact rotated pad and places its via
    // at half-pitch diagonal distance (~sqrt(0.5^2 + 0.5^2) = 0.7071 mm)
    for (const trace of traces) {
      const start = trace.route[0]!
      const via = trace.route.find((pt) => pt.route_type === "via")!
      expect(start.route_type).toBe("wire")
      expect(via).toBeDefined()
      if (start.route_type === "wire") {
        const dist = Math.hypot(via.x - start.x, via.y - start.y)
        expect(dist).toBeGreaterThan(0.45)
        expect(dist).toBeLessThan(0.8)
      }
    }
  }
}, 20_000)

test("dogbone fanout at 45 and 30 degrees works on bottom layer and with offset center (#5809)", async () => {
  for (const rotation of [30, 45]) {
    const { circuit } = getTestFixture()
    circuit.add(
      <board
        width={22}
        height={22}
        layers={4}
        routeRemaining={false}
        minTraceWidth={0.1}
        minViaPadDiameter={0.4}
        minViaHoleDiameter={0.15}
      >
        <fanout autorouter="dogbone" fanoutRoutingLayers={["inner2"]}>
          <chip
            name="U1"
            pcbX={1.5}
            pcbY={-1}
            pcbRotation={rotation}
            layer="bottom"
            footprint="bga36_grid6x6_p1mm_w6mm_h6mm_pad0.5mm_circularpads"
            connections={{
              pin1: "net.DATA0",
              pin6: "net.DATA1",
              pin8: "net.VCC",
              pin15: "net.GND",
            }}
          />
        </fanout>
      </board>,
    )

    await circuit.renderUntilSettled()

    const errors = circuit
      .getCircuitJson()
      .filter((element) => element.type.endsWith("_error"))
    expect(errors).toEqual([])
    expect(circuit.db.pcb_via.list()).toHaveLength(4)
    expect(circuit.db.pcb_trace.list()).toHaveLength(4)
  }
}, 20_000)

test("dogbone fanout at 45 degrees hands off cleanly to routeRemaining (#5809)", async () => {
  const { circuit } = getTestFixture()
  circuit.add(
    <board
      width={24}
      height={24}
      layers={4}
      routeRemaining
      minTraceWidth={0.1}
      minViaPadDiameter={0.4}
      minViaHoleDiameter={0.15}
    >
      <fanout autorouter="dogbone" fanoutRoutingLayers={["inner2"]}>
        <chip
          name="U1"
          footprint="bga36_grid6x6_p1mm_w6mm_h6mm_pad0.5mm_circularpads"
          pcbRotation={45}
        />
      </fanout>
      <resistor name="R1" resistance="1k" footprint="0402" pcbX={8} pcbY={0} />
      <trace from=".U1 > .pin1" to=".R1 > .pin1" />
    </board>,
  )

  await circuit.renderUntilSettled()

  const errors = circuit
    .getCircuitJson()
    .filter((element) => element.type.endsWith("_error"))
  expect(errors).toEqual([])
  expect(circuit.db.pcb_via.list().length).toBeGreaterThanOrEqual(1)
  expect(circuit.db.pcb_trace.list().length).toBeGreaterThanOrEqual(2)
}, 20_000)
