import { beforeAll, expect, test } from "bun:test"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

const { circuit } = getTestFixture({ platform: { schematicDisabled: true } })

beforeAll(async () => {
  circuit.add(
    <board width={10} height={8} layers={2} routingDisabled>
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
        name="INCOMPATIBLE"
        from=".TOP > .pin1"
        to=".BOTTOM > .pin1"
        pcbPath={[{ x: 3, y: 1 }]}
      />
      <pcbnotetext
        text="Top-only to bottom-only needs a via"
        pcbY={3}
        fontSize={0.4}
      />
    </board>,
  )
  await circuit.renderUntilSettled()
  await expect(circuit).toMatchPcbSnapshot(import.meta.path)
})

test("pcbPath rejects endpoints without a shared copper layer", () => {
  expect(circuit.db.pcb_trace.list()).toHaveLength(0)
  expect(circuit.db.pcb_trace_error.list()).toMatchObject([
    {
      message:
        'pcbPath for trace "INCOMPATIBLE" has no shared copper layer between its ports. Add an explicit via to change layers.',
      pcb_port_ids: circuit.db.pcb_port.list().map((port) => port.pcb_port_id),
    },
  ])
})
