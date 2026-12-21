import { expect, test } from "bun:test"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("a footprint trace connects to the selected net on the rendered board", async () => {
  const { circuit } = getTestFixture()
  circuit.add(
    <board width={12} height={8}>
      <net name="POWER" />
      <chip
        name="U1"
        footprint={
          <footprint>
            <pcbtrace
              connectsTo="net.RETURN"
              route={[
                { route_type: "wire", x: -2, y: 0, layer: "top", width: 0.3 },
                { route_type: "wire", x: 2, y: 0, layer: "top", width: 0.3 },
              ]}
            />
          </footprint>
        }
      />
    </board>,
  )
  await circuit.renderUntilSettled()

  const trace = circuit.db.pcb_trace.list()[0]
  const source = circuit.db.source_trace.get(trace.source_trace_id!)
  expect(source?.connected_source_net_ids).toHaveLength(1)
  expect(
    circuit.db.source_net.get(source!.connected_source_net_ids[0])?.name,
  ).toBe("RETURN")
})
