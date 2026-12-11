import { expect, test } from "bun:test"
import { createPcbLayerStackSvg } from "tests/fixtures/create-pcb-layer-stack-svg"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("pcbPaths selects a shared inner copper layer", async () => {
  const { circuit } = getTestFixture({ platform: { schematicDisabled: true } })
  circuit.add(
    <board
      width={10}
      height={8}
      layers={4}
      routingDisabled
      allowBlindAndBuriedVias
    >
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
      <via name="V1" pcbX={3} fromLayer="inner2" toLayer="bottom" />
      <trace
        from="J1.pin1"
        to="V1.inner2"
        pcbPaths={[["J1.pin1", { x: 3, y: 1 }, "V1.inner2"]]}
        thickness={0.25}
      />
      <pcbnotetext
        text="pcbPaths: PTH to via.inner2 on inner2"
        pcbY={3}
        fontSize={0.4}
      />
    </board>,
  )
  await circuit.renderUntilSettled()

  expect(circuit.db.pcb_trace.list()[0].route).toMatchObject([
    { route_type: "wire", x: -3, y: 0, layer: "inner2" },
    { route_type: "wire", x: 0, y: 1, layer: "inner2" },
    { route_type: "wire", x: 3, y: 0, layer: "inner2" },
  ])
  expect(circuit.db.pcb_trace_error.list()).toEqual([])
  await expect(
    createPcbLayerStackSvg(circuit.getCircuitJson()),
  ).toMatchSvgSnapshot(import.meta.path, undefined, { diffThresholdPercent: 0 })
})
