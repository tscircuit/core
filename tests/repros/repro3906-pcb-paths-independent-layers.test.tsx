import { expect, test } from "bun:test"
import { createPcbLayerStackSvg } from "tests/fixtures/create-pcb-layer-stack-svg"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("pcbPaths chooses each branch layer independently of its coordinate anchor", async () => {
  const { circuit } = getTestFixture({ platform: { schematicDisabled: true } })
  circuit.add(
    <board width={10} height={10} layers={2} routingDisabled>
      <chip
        name="TOP"
        pcbX={-3}
        pinLabels={{ pin1: "SIGNAL" }}
        footprint={
          <footprint>
            <smtpad portHints={["1"]} shape="rect" width={1} height={1} />
          </footprint>
        }
      />
      <chip
        name="J1"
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
        path={["TOP.pin1", "J1.pin1", "BOTTOM.pin1"]}
        pcbPathRelativeTo="TOP.pin1"
        pcbPaths={[
          ["TOP.pin1", { x: 1.5, y: 1 }, "J1.pin1"],
          ["J1.pin1", { x: 4.5, y: 1 }, "BOTTOM.pin1"],
          [{ x: 6, y: -1 }, "BOTTOM.pin1"],
        ]}
        thickness={0.25}
      />
      <pcbnotetext
        text="Top branch reaches PTH; bottom branches reach bottom pad"
        pcbY={3.5}
        fontSize={0.3}
      />
    </board>,
  )
  await circuit.renderUntilSettled()

  expect(circuit.db.pcb_trace.list().map((trace) => trace.route)).toMatchObject(
    [
      [
        { route_type: "wire", x: -3, y: 0, layer: "top" },
        { route_type: "wire", x: -1.5, y: 1, layer: "top" },
        { route_type: "wire", x: 0, y: 0, layer: "top" },
      ],
      [
        { route_type: "wire", x: 0, y: 0, layer: "bottom" },
        { route_type: "wire", x: 1.5, y: 1, layer: "bottom" },
        { route_type: "wire", x: 3, y: 0, layer: "bottom" },
      ],
      [
        { route_type: "wire", x: 3, y: -1, layer: "bottom" },
        { route_type: "wire", x: 3, y: 0, layer: "bottom" },
      ],
    ],
  )
  expect(circuit.db.pcb_trace_error.list()).toEqual([])
  await expect(
    createPcbLayerStackSvg(circuit.getCircuitJson()),
  ).toMatchSvgSnapshot(import.meta.path, undefined, { diffThresholdPercent: 0 })
})
