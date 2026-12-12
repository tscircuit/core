import { expect, test } from "bun:test"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("pcbPaths keeps explicit top-to-bottom via transitions", async () => {
  const { circuit } = getTestFixture({ platform: { schematicDisabled: true } })
  circuit.add(
    <board width={10} height={8} layers={2} routingDisabled>
      <chip
        name="J1"
        pcbX={-3}
        pinLabels={{ pin1: "SIGNAL" }}
        footprint={
          <footprint>
            <platedhole
              portHints={["1"]}
              shape="circle"
              outerDiameter={1.4}
              holeDiameter={0.8}
            />
          </footprint>
        }
      />
      <chip
        name="BOTTOM"
        pcbX={3}
        layer="bottom"
        pinLabels={{ pin1: "SIGNAL" }}
        footprint={
          <footprint>
            <smtpad portHints={["1"]} shape="rect" width={1} height={1} />
          </footprint>
        }
      />
      <trace
        from="J1.pin1"
        to="BOTTOM.pin1"
        pcbPaths={[
          [
            "J1.pin1",
            { x: 3, y: 1 },
            { x: 3, y: 1, via: true, fromLayer: "top", toLayer: "bottom" },
            { x: 3, y: 1 },
            "BOTTOM.pin1",
          ],
        ]}
        thickness={0.25}
      />
      <pcbnotetext
        text="pcbPaths: explicit via keeps top, then bottom"
        pcbY={3}
        fontSize={0.35}
      />
    </board>,
  )
  await circuit.renderUntilSettled()

  expect(circuit.db.pcb_trace.list()[0].route).toMatchObject([
    { route_type: "wire", x: -3, y: 0, layer: "top" },
    { route_type: "wire", x: 0, y: 1, layer: "top" },
    { route_type: "via", x: 0, y: 1, from_layer: "top", to_layer: "bottom" },
    { route_type: "wire", x: 0, y: 1, layer: "bottom" },
    { route_type: "wire", x: 3, y: 0, layer: "bottom" },
  ])
  expect(circuit.db.pcb_via.list()).toHaveLength(1)
  expect(circuit.db.pcb_trace_error.list()).toEqual([])
  await expect(circuit).toMatchPcbSnapshot(import.meta.path)
})
