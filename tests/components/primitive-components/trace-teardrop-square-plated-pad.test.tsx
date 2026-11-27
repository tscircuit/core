import { expect, test } from "bun:test"
import type { PcbTrace } from "circuit-json"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

const getRouteStartWidth = (pcbTrace: PcbTrace) => {
  const start = pcbTrace.route[0]
  if (start?.route_type !== "wire") throw new Error("Expected wire start")
  return start.width
}

test.failing(
  "teardrops reach the square pin 1 pad of a pin header",
  async () => {
    const { circuit } = getTestFixture({
      platform: { drcChecksDisabled: true },
    })
    circuit.add(
      <board width={12} height={7}>
        <pinheader
          name="J1"
          pinCount={2}
          pitch="2.54mm"
          pcbX={-4}
          pcbRotation={90}
        />
        <resistor
          name="R1"
          resistance="1k"
          footprint="0603"
          pcbX={1}
          pcbY={-1.27}
        />
        <capacitor
          name="C1"
          capacitance="100nF"
          footprint="0603"
          pcbX={1}
          pcbY={1.27}
        />
        <trace
          name="VIN"
          from="J1.pin1"
          to="R1.pin1"
          thickness={0.2}
          pcbPath={[]}
          pcbTeardrops
        />
        <trace
          name="SENSE"
          from="J1.pin2"
          to="C1.pin1"
          thickness={0.2}
          pcbPath={[]}
          pcbTeardrops
        />
        <pcbnotetext
          pcbY={-2.8}
          text="Teardrops expected at both J1 pads"
          fontSize={0.35}
        />
      </board>,
    )

    await circuit.renderUntilSettled()
    await expect(circuit.getCircuitJson()).toMatchPcbSnapshot(import.meta.path)

    const [squarePad, roundPad] = circuit.db.pcb_plated_hole.list()
    expect(squarePad.shape).toBe("circular_hole_with_rect_pad")
    expect(roundPad.shape).toBe("circle")

    const vin = circuit.db.pcb_trace.list()[0]
    const sense = circuit.db.pcb_trace.list()[1]
    // 0.8 x the 1.5 mm copper across each J1 pad
    expect(getRouteStartWidth(sense)).toBeCloseTo(1.2, 6)
    expect(getRouteStartWidth(vin)).toBeCloseTo(1.2, 6)
  },
)
