import { expect, test } from "bun:test"
import { checkCopperPourShorts } from "@tscircuit/checks"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("pcbPath keeps bottom copper clear of ground between consecutive vias", async () => {
  const { circuit } = getTestFixture()
  circuit.schematicDisabled = true
  circuit.add(
    <board width={18} height={10} layers={4} routingDisabled>
      <testpoint name="A" footprintVariant="pad" padDiameter={0.6} pcbX={-7} />
      <testpoint name="B" footprintVariant="pad" padDiameter={0.6} pcbX={7} />
      <trace
        from="A.pin1"
        to="B.pin1"
        thickness={0.3}
        pcbPathRelativeTo="A.pin1"
        pcbPath={[
          { x: 4, y: 0, via: true, fromLayer: "top", toLayer: "bottom" },
          { x: 10, y: 0, via: true, fromLayer: "bottom", toLayer: "top" },
        ]}
      />
      <via
        name="G"
        connectsTo="net.GND"
        pcbX={5}
        pcbY={3}
        fromLayer="top"
        toLayer="bottom"
        holeDiameter={0.3}
        outerDiameter={0.6}
      />
      <copperpour connectsTo="net.GND" layer="bottom" />
      <pcbnotetext pcbY={3} text="GND clear along 6 mm trace" fontSize={0.45} />
    </board>,
  )
  await circuit.renderUntilSettled()

  const trace = circuit.db.pcb_trace.list()[0]!
  expect(trace.route.slice(2, 4)).toEqual([
    { route_type: "wire", layer: "bottom", x: -3, y: 0, width: 0.3 },
    { route_type: "wire", layer: "bottom", x: 3, y: 0, width: 0.3 },
  ])
  expect(trace.trace_length).toBeCloseTo(14 + 2 * 1.6)
  expect(circuit.db.pcb_copper_pour.list()).toHaveLength(1)
  expect(checkCopperPourShorts(circuit.getCircuitJson())).toEqual([])
  await expect(circuit).toMatchPcbSnapshot(import.meta.path, {
    layer: "bottom",
  })
})
