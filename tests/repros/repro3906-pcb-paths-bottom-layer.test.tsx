import { expect, test } from "bun:test"
import { createPcbLayerStackSvg } from "tests/fixtures/create-pcb-layer-stack-svg"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("pcbPaths selects bottom copper in either direction", async () => {
  const { circuit } = getTestFixture({ platform: { schematicDisabled: true } })
  circuit.add(
    <board width={12} height={10} layers={2} routingDisabled>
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
      <via name="V1" pcbX={3} fromLayer="top" toLayer="bottom" />
      <trace
        from="J1.pin1"
        to="V1.bottom"
        pcbPathRelativeTo="J1.pin1"
        pcbPaths={[
          ["J1.pin1", { x: 3, y: 1 }, "V1.bottom"],
          ["V1.bottom", { x: 3, y: -1 }, "J1.pin1"],
        ]}
        thickness={0.25}
      />
      <pcbnotetext
        text="pcbPaths: PTH to via.bottom and back on bottom"
        pcbY={3.5}
        fontSize={0.35}
      />
    </board>,
  )
  await circuit.renderUntilSettled()

  expect(circuit.db.pcb_trace.list().map((trace) => trace.route)).toMatchObject(
    [
      [
        { route_type: "wire", x: -3, y: 0, layer: "bottom" },
        { route_type: "wire", x: 0, y: 1, layer: "bottom" },
        { route_type: "wire", x: 3, y: 0, layer: "bottom" },
      ],
      [
        { route_type: "wire", x: 3, y: 0, layer: "bottom" },
        { route_type: "wire", x: 0, y: -1, layer: "bottom" },
        { route_type: "wire", x: -3, y: 0, layer: "bottom" },
      ],
    ],
  )
  expect(circuit.db.pcb_trace_error.list()).toEqual([])
  await expect(
    createPcbLayerStackSvg(circuit.getCircuitJson()),
  ).toMatchSvgSnapshot(import.meta.path, undefined, { diffThresholdPercent: 0 })
})
