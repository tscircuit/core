import { beforeAll, expect, test } from "bun:test"
import { createPcbLayerStackSvg } from "tests/fixtures/create-pcb-layer-stack-svg"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

const { circuit } = getTestFixture({ platform: { schematicDisabled: true } })

beforeAll(async () => {
  circuit.add(
    <board width={12} height={12} layers={2} routingDisabled>
      <chip
        name="J1"
        pcbX={-3}
        pcbY={2}
        pinLabels={{ pin1: "FORWARD" }}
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
      <via
        name="V1"
        pcbX={3}
        pcbY={2}
        fromLayer="top"
        toLayer="bottom"
        holeDiameter={0.3}
        outerDiameter={0.6}
      />
      <trace
        name="FORWARD"
        from=".J1 > .pin1"
        to=".V1 > .bottom"
        pcbPath={[{ x: 3, y: 0 }]}
        thickness={0.25}
      />
      <chip
        name="J2"
        pcbX={-3}
        pcbY={-2}
        pinLabels={{ pin1: "REVERSE" }}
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
      <via
        name="V2"
        pcbX={3}
        pcbY={-2}
        fromLayer="top"
        toLayer="bottom"
        holeDiameter={0.3}
        outerDiameter={0.6}
      />
      <trace
        name="REVERSE"
        from=".V2 > .bottom"
        to=".J2 > .pin1"
        pcbPath={[{ x: -3, y: 0 }]}
        thickness={0.25}
      />
      <chip
        name="CROSS"
        pinLabels={{ pin1: "TOP", pin2: "TOP" }}
        footprint={
          <footprint>
            <smtpad
              portHints={["1"]}
              pcbY={3.5}
              shape="rect"
              width={0.8}
              height={0.8}
            />
            <smtpad
              portHints={["2"]}
              pcbY={-3.5}
              shape="rect"
              width={0.8}
              height={0.8}
            />
          </footprint>
        }
      />
      <trace
        name="TOP_CROSSING"
        from=".CROSS > .pin1"
        to=".CROSS > .pin2"
        pcbPath={[]}
        thickness={0.25}
      />
      <pcbnotetext
        text="Both horizontal paths must be bottom"
        pcbY={5}
        fontSize={0.45}
      />
      <pcbnotetext text="PTH to via.bottom" pcbY={2.8} fontSize={0.35} />
      <pcbnotetext text="via.bottom to PTH" pcbY={-2.8} fontSize={0.35} />
      <pcbnotetext
        text="Vertical trace is top copper"
        pcbY={-5}
        fontSize={0.4}
      />
    </board>,
  )
  await circuit.renderUntilSettled()
  // Keep snapshot failures outside the expected-failure assertion.
  await expect(
    createPcbLayerStackSvg(circuit.getCircuitJson()),
  ).toMatchSvgSnapshot(import.meta.path, undefined, { diffThresholdPercent: 0 })
})

test.failing(
  "pcbPath uses the bottom endpoint layer in either direction",
  () => {
    const forwardSource = circuit.db.source_trace
      .list()
      .find((trace) => trace.name === "FORWARD")!
    const reverseSource = circuit.db.source_trace
      .list()
      .find((trace) => trace.name === "REVERSE")!
    const [forward] = circuit.db.pcb_trace.list({
      source_trace_id: forwardSource.source_trace_id,
    })
    const [reverse] = circuit.db.pcb_trace.list({
      source_trace_id: reverseSource.source_trace_id,
    })
    expect(forward.route).toMatchObject([
      { route_type: "wire", x: -3, y: 2, layer: "bottom", width: 0.25 },
      { route_type: "wire", x: 0, y: 2, layer: "bottom", width: 0.25 },
      { route_type: "wire", x: 3, y: 2, layer: "bottom", width: 0.25 },
    ])
    expect(reverse.route).toMatchObject([
      { route_type: "wire", x: 3, y: -2, layer: "bottom", width: 0.25 },
      { route_type: "wire", x: 0, y: -2, layer: "bottom", width: 0.25 },
      { route_type: "wire", x: -3, y: -2, layer: "bottom", width: 0.25 },
    ])
    expect(circuit.db.pcb_via.list()).toHaveLength(2)
    expect(circuit.db.pcb_trace_error.list()).toEqual([])
  },
)
