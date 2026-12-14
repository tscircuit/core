import { beforeAll, expect, test } from "bun:test"
import { createPcbLayerStackSvg } from "tests/fixtures/create-pcb-layer-stack-svg"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

const { circuit } = getTestFixture({ platform: { schematicDisabled: true } })

beforeAll(async () => {
  circuit.add(
    <board width={10} height={8} routingDisabled>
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
      <trace from="J1.pin1" to="V1.bottom" pcbPath={[{ x: 3, y: 1 }]} />
      <trace from="V1.bottom" to="J1.pin1" pcbPath={[{ x: -3, y: -1 }]} />
      <pcbnotetext
        text="Both pcbPath directions must use bottom copper"
        pcbY={3}
        fontSize={0.3}
      />
    </board>,
  )
  await circuit.renderUntilSettled()
  await expect(
    createPcbLayerStackSvg(circuit.getCircuitJson()),
  ).toMatchSvgSnapshot(import.meta.path, undefined, { diffThresholdPercent: 0 })
})

test.failing("pcbPath selects bottom copper in either direction", () => {
  expect(circuit.db.pcb_trace.list().map(({ route }) => route)).toMatchObject([
    [{ layer: "bottom" }, { layer: "bottom" }, { layer: "bottom" }],
    [{ layer: "bottom" }, { layer: "bottom" }, { layer: "bottom" }],
  ])
  expect(circuit.db.pcb_trace_error.list()).toEqual([])
})
