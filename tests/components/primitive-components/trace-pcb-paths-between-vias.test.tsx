import { expect, test } from "bun:test"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("pcbPaths preserves an explicit endpoint and the bend before a return via", async () => {
  const { circuit } = getTestFixture()
  circuit.schematicDisabled = true
  circuit.add(
    <board width={18} height={10} routingDisabled>
      <testpoint name="A" footprintVariant="pad" padDiameter={0.6} pcbX={-7} />
      <testpoint name="B" footprintVariant="pad" padDiameter={0.6} pcbX={7} />
      <trace
        from="A.pin1"
        to="B.pin1"
        thickness={0.25}
        pcbPathRelativeTo="A.pin1"
        pcbPaths={[
          [
            "A.pin1",
            { x: 4, y: 0, via: true, fromLayer: "top", toLayer: "bottom" },
            { x: 4, y: 0 },
            { x: 7, y: 2 },
            { x: 10, y: 0, via: true, fromLayer: "bottom", toLayer: "top" },
            "B.pin1",
          ],
        ]}
      />
      <pcbnotetext pcbY={-2} text="One bend between vias" fontSize={0.45} />
    </board>,
  )
  await circuit.renderUntilSettled()

  const trace = circuit.db.pcb_trace.list()[0]!
  expect(trace.route.slice(2, -2)).toEqual([
    { route_type: "wire", layer: "bottom", x: -3, y: 0, width: 0.25 },
    { route_type: "wire", layer: "bottom", x: 0, y: 2, width: 0.25 },
    { route_type: "wire", layer: "bottom", x: 3, y: 0, width: 0.25 },
  ])
  expect(circuit.db.pcb_via.list()).toHaveLength(2)
  await expect(circuit).toMatchPcbSnapshot(import.meta.path, {
    layer: "bottom",
  })
})
