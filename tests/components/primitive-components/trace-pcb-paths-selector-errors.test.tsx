import { expect, test } from "bun:test"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("pcbPaths reports unresolved selectors and keeps valid sibling paths", async () => {
  const { circuit } = getTestFixture({ platform: { schematicDisabled: true } })
  circuit.add(
    <board width={10} height={8} routingDisabled>
      <chip
        name="U1"
        pinLabels={{ pin1: "START", pin2: "END" }}
        footprint={
          <footprint>
            <smtpad
              portHints={["1"]}
              pcbX={-3}
              width={1}
              height={1}
              shape="rect"
            />
            <smtpad
              portHints={["2"]}
              pcbX={3}
              width={1}
              height={1}
              shape="rect"
            />
          </footprint>
        }
      />
      <trace
        name="SIGNAL"
        from="U1.pin1"
        to="U1.pin2"
        pcbPaths={[
          ["U1.pin1", "MISSING.pin1"],
          ["U1.pin1", { x: 0, y: -1 }, "U1.pin2"],
        ]}
      />
      <pcbnotetext
        text="Reject the missing selector; keep the valid path"
        pcbY={3}
        fontSize={0.3}
      />
    </board>,
  )
  await circuit.renderUntilSettled()

  expect(circuit.db.pcb_trace_error.list()).toMatchObject([
    {
      message:
        'Could not resolve pcbPaths[0] selector "MISSING.pin1" for trace "SIGNAL"',
    },
  ])
  expect(circuit.db.pcb_trace.list()).toHaveLength(1)
  expect(circuit.db.pcb_trace.list()[0].route).toMatchObject([
    { route_type: "wire", start_pcb_port_id: expect.any(String), layer: "top" },
    { route_type: "wire", x: 0, y: -1, layer: "top" },
    { route_type: "wire", end_pcb_port_id: expect.any(String), layer: "top" },
  ])
  await expect(circuit).toMatchPcbSnapshot(import.meta.path)
})
