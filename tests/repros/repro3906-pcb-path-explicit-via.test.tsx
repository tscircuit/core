import { expect, test } from "bun:test"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("both manual path props preserve explicit top-to-bottom vias", async () => {
  const { circuit } = getTestFixture({ platform: { schematicDisabled: true } })
  circuit.add(
    <board width={10} height={8} routingDisabled>
      <chip
        name="J1"
        pcbX={-3}
        pinLabels={{ pin1: "PTH" }}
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
        pinLabels={{ pin1: "BOTTOM" }}
        footprint={
          <footprint>
            <smtpad portHints={["1"]} shape="rect" width={1} height={1} />
          </footprint>
        }
      />
      <trace
        from="J1.pin1"
        to="BOTTOM.pin1"
        pcbPath={[
          { x: 3, y: 1, via: true, fromLayer: "top", toLayer: "bottom" },
          { x: 4.5, y: 1 },
        ]}
      />
      <trace
        from="J1.pin1"
        to="BOTTOM.pin1"
        pcbPaths={[
          [
            "J1.pin1",
            { x: 3, y: -1 },
            { x: 3, y: -1, via: true, fromLayer: "top", toLayer: "bottom" },
            { x: 3, y: -1 },
            "BOTTOM.pin1",
          ],
        ]}
      />
      <pcbnotetext
        text="Explicit vias keep top copper before bottom"
        pcbY={3}
        fontSize={0.3}
      />
    </board>,
  )
  await circuit.renderUntilSettled()
  await expect(circuit).toMatchPcbSnapshot(import.meta.path)
  expect(circuit.db.pcb_trace.list().map(({ route }) => route)).toMatchObject([
    [
      { layer: "top" },
      { route_type: "via", from_layer: "top", to_layer: "bottom" },
      { layer: "bottom" },
      { layer: "bottom" },
    ],
    [
      { layer: "top" },
      { layer: "top" },
      { route_type: "via", from_layer: "top", to_layer: "bottom" },
      { layer: "bottom" },
      { layer: "bottom" },
    ],
  ])
  expect(circuit.db.pcb_trace_error.list()).toEqual([])
})
