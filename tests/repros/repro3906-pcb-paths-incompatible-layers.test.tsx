import { expect, test } from "bun:test"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("pcbPaths rejects incompatible layers without dropping valid sibling paths", async () => {
  const { circuit } = getTestFixture({ platform: { schematicDisabled: true } })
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
        from="TOP.pin1"
        to="BOTTOM.pin1"
        pcbPaths={[
          ["TOP.pin1", { x: 3, y: 1 }, "BOTTOM.pin1"],
          ["TOP.pin1", { x: 2, y: -1 }],
        ]}
      />
      <pcbnotetext
        text="Reject top-to-bottom; keep the top free-end path"
        pcbY={3}
        fontSize={0.35}
      />
    </board>,
  )
  await circuit.renderUntilSettled()

  expect(circuit.db.pcb_trace.list()).toHaveLength(1)
  expect(circuit.db.pcb_trace.list()[0].route).toMatchObject([
    { route_type: "wire", x: -3, y: 0, layer: "top" },
    { route_type: "wire", x: -1, y: -1, layer: "top" },
  ])
  expect(circuit.db.pcb_trace_error.list()).toMatchObject([
    {
      message:
        'pcbPaths[0] for trace "INCOMPATIBLE" has no shared copper layer between its ports. Add an explicit via to change layers.',
      pcb_port_ids: circuit.db.pcb_port.list().map((port) => port.pcb_port_id),
    },
  ])
  await expect(circuit).toMatchPcbSnapshot(import.meta.path)
})
