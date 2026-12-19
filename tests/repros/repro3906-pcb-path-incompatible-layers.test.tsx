import { beforeAll, expect, test } from "bun:test"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

const { circuit } = getTestFixture({ platform: { schematicDisabled: true } })

beforeAll(async () => {
  circuit.add(
    <board width={10} height={8} routingDisabled>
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
        name="SINGULAR"
        from="TOP.pin1"
        to="BOTTOM.pin1"
        pcbPath={[{ x: 3, y: 1 }]}
      />
      <trace
        name="PLURAL"
        from="TOP.pin1"
        to="BOTTOM.pin1"
        pcbPaths={[
          ["TOP.pin1", { x: 3, y: -1 }, "BOTTOM.pin1"],
          ["TOP.pin1", "MISSING.pin1"],
          ["TOP.pin1", { x: 2, y: -2 }],
        ]}
      />
      <pcbnotetext
        text="Reject incompatible paths; keep the top free end"
        pcbY={3}
        fontSize={0.3}
      />
    </board>,
  )
  await circuit.renderUntilSettled()
  await expect(circuit).toMatchPcbSnapshot(import.meta.path)
})

test.failing("manual paths reject incompatible layers", () => {
  expect(circuit.db.pcb_trace.list()).toMatchObject([
    { route: [{ layer: "top" }, { x: -1, y: -2, layer: "top" }] },
  ])
  expect(circuit.db.pcb_trace_error.list()).toMatchObject([
    {
      message: expect.stringContaining(
        'pcbPath for trace "SINGULAR" has no shared copper layer',
      ),
    },
    {
      message: expect.stringContaining(
        'pcbPaths[0] for trace "PLURAL" has no shared copper layer',
      ),
    },
    { message: expect.stringContaining('selector "MISSING.pin1"') },
  ])
})
