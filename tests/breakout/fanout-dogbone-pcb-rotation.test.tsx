import { expect, test } from "bun:test"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("dogbone fanout solves 45-degree-family BGA rotations on top and bottom layers", async () => {
  for (const layer of ["top", "bottom"] as const) {
    for (const rotation of [45, 135, 225, 315, -45]) {
      const { circuit } = getTestFixture()
      circuit.add(
        <board
          width={18}
          height={18}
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
              layer={layer}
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

      const traces = circuit.db.pcb_trace.list()
      expect(traces).toHaveLength(8)

      const pads = circuit.db.pcb_smtpad.list()
      expect(pads).toHaveLength(36)

      for (const trace of traces) {
        const start = trace.route[0]!
        const via = trace.route.find((point) => point.route_type === "via")!
        const end = trace.route.at(-1)!
        expect(start.route_type).toBe("wire")
        expect(via).toBeDefined()
        expect(end.route_type).toBe("wire")
        if (start.route_type !== "wire" || end.route_type !== "wire") continue

        expect(start.layer).toBe(layer)
        expect(end).toMatchObject({
          layer: "inner2",
          x: via.x,
          y: via.y,
        })

        // A 45-degree interstitial escape on a 1 mm grid rotated by 45° becomes
        // an axis-aligned escape of length sqrt(0.5) mm in board coordinates.
        const dx = Math.abs(via.x - start.x)
        const dy = Math.abs(via.y - start.y)
        const isStraightOr45 =
          dx <= 1e-6 || dy <= 1e-6 || Math.abs(dx - dy) <= 1e-6
        expect(isStraightOr45).toBe(true)
        expect(Math.hypot(dx, dy)).toBeCloseTo(Math.SQRT1_2, 5)

        // Every placed via must clear all 36 rotated BGA pads (r=0.25 + r=0.20 = 0.45).
        for (const pad of pads) {
          if (pad.shape !== "circle") continue
          const centerDist = Math.hypot(via.x - pad.x, via.y - pad.y)
          expect(centerDist).toBeGreaterThan(0.7)
        }
      }
    }
  }
}, 25_000)

test("dogbone fanout at 45° hands off cleanly to downstream board routing", async () => {
  const { circuit } = getTestFixture()
  circuit.add(
    <board
      width={20}
      height={16}
      layers={4}
      minTraceWidth={0.1}
      minViaPadDiameter={0.4}
      minViaHoleDiameter={0.15}
    >
      <fanout autorouter="dogbone" fanoutRoutingLayers={["inner2"]}>
        <chip
          name="U1"
          pcbX={-3}
          pcbY={0}
          pcbRotation={45}
          footprint="bga36_grid6x6_p1mm_w6mm_h6mm_pad0.5mm_circularpads"
          connections={{
            pin1: "net.SIG_A",
            pin36: "net.SIG_B",
          }}
        />
      </fanout>
      <resistor
        name="R1"
        resistance="1k"
        footprint="0402"
        pcbX={6}
        pcbY={2}
        connections={{ pin1: "net.SIG_A" }}
      />
      <resistor
        name="R2"
        resistance="1k"
        footprint="0402"
        pcbX={6}
        pcbY={-2}
        connections={{ pin1: "net.SIG_B" }}
      />
    </board>,
  )

  await circuit.renderUntilSettled()

  const errors = circuit
    .getCircuitJson()
    .filter((element) => element.type.endsWith("_error"))
  expect(errors).toEqual([])
  expect(circuit.db.pcb_via.list().length).toBeGreaterThanOrEqual(2)
}, 25_000)

test("dogbone fanout reports an explicit pcbRotation diagnostic for non-45° angles", async () => {
  for (const rotation of [10, 30, 89]) {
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
            }}
          />
        </fanout>
      </board>,
    )

    await circuit.renderUntilSettled()

    const autoroutingErrors = circuit.db.pcb_autorouting_error.list()
    expect(autoroutingErrors).toHaveLength(1)
    expect(autoroutingErrors[0]?.message).toContain("pcbRotation")
    expect(autoroutingErrors[0]?.message).toContain(`${rotation}°`)
    expect(autoroutingErrors[0]?.message).toContain("U1")
  }
})
