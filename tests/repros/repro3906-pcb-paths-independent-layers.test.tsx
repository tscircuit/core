import { beforeAll, expect, test } from "bun:test"
import { createPcbLayerStackSvg } from "tests/fixtures/create-pcb-layer-stack-svg"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

const { circuit } = getTestFixture({ platform: { schematicDisabled: true } })

beforeAll(async () => {
  circuit.add(
    <board
      width={12}
      height={12}
      layers={4}
      routingDisabled
      allowBlindAndBuriedVias
    >
      <chip
        name="TOP"
        pcbX={-3}
        pinLabels={{ pin1: "TOP" }}
        footprint={
          <footprint>
            <smtpad portHints={["1"]} shape="rect" width={1} height={1} />
          </footprint>
        }
      />
      <chip
        name="J1"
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
      <via name="V1" pcbY={-3} fromLayer="inner2" toLayer="bottom" />
      <trace
        path={["TOP.pin1", "J1.pin1", "BOTTOM.pin1", "V1.inner2"]}
        pcbPathRelativeTo="TOP.pin1"
        pcbPaths={[
          ["TOP.pin1", { x: 1.5, y: 1 }, "J1.pin1"],
          ["J1.pin1", { x: 4.5, y: 1 }, "BOTTOM.pin1"],
          ["BOTTOM.pin1", { x: 4.5, y: -1 }, "J1.pin1"],
          [{ x: 6, y: -2 }, "BOTTOM.pin1"],
          ["J1.pin1", { x: 3, y: -1.5 }, "V1.inner2"],
        ]}
      />
      <pcbnotetext
        text="Each pcbPaths branch uses its own ports' layer"
        pcbY={4.5}
        fontSize={0.3}
      />
      <pcbnotetext
        text="Top anchor; bottom branches; inner2 to V1"
        pcbY={-4.5}
        fontSize={0.3}
      />
    </board>,
  )
  await circuit.renderUntilSettled()
  await expect(
    createPcbLayerStackSvg(circuit.getCircuitJson()),
  ).toMatchSvgSnapshot(import.meta.path, undefined, { diffThresholdPercent: 0 })
})

test.failing("pcbPaths selects each branch's copper layer", () => {
  expect(circuit.db.pcb_trace.list().map(({ route }) => route)).toMatchObject([
    [{ layer: "top" }, { layer: "top" }, { layer: "top" }],
    [{ layer: "bottom" }, { layer: "bottom" }, { layer: "bottom" }],
    [{ layer: "bottom" }, { layer: "bottom" }, { layer: "bottom" }],
    [{ x: 3, y: -2, layer: "bottom" }, { layer: "bottom" }],
    [{ layer: "inner2" }, { layer: "inner2" }, { layer: "inner2" }],
  ])
  expect(circuit.db.pcb_trace_error.list()).toEqual([])
})
