import { expect, test } from "bun:test"
import { applyEditEvents } from "lib"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("trace hints without IDs only edit the requested port's hint", async () => {
  const { circuit } = getTestFixture()
  circuit.add(
    <board width={10} height={10} routingDisabled>
      <resistor name="R1" resistance="1k" footprint="0402" />
      <pcbtrace
        route={[
          { route_type: "wire", x: 0, y: 2, layer: "top", width: 0.2 },
          { route_type: "wire", x: 2, y: 2, layer: "top", width: 0.2 },
        ]}
      />
    </board>,
  )
  await circuit.renderUntilSettled()
  const [first, second] = circuit.db.pcb_port.list()
  const original = circuit.getCircuitJson()
  const updated = applyEditEvents({
    circuitJson: original,
    editEvents: [first, second, first].map((port, i) => ({
      edit_event_id: String(i),
      created_at: i,
      edit_event_type: "edit_pcb_trace_hint" as const,
      pcb_edit_event_type: "edit_trace_hint" as const,
      pcb_port_id: port.pcb_port_id,
      route: [{ x: i, y: 1 }],
    })),
  })

  await expect(updated).toMatchPcbSnapshot(import.meta.path)
  expect(updated.filter((e) => e.type !== "pcb_trace_hint")).toEqual(
    JSON.parse(JSON.stringify(original)),
  )
  const hints = updated.filter((e) => e.type === "pcb_trace_hint")
  expect(hints).toHaveLength(2)
  expect(hints.find((h) => h.pcb_port_id === first.pcb_port_id)?.route).toEqual(
    [{ x: 2, y: 1 }],
  )
  expect(
    hints.find((h) => h.pcb_port_id === second.pcb_port_id)?.route,
  ).toEqual([{ x: 1, y: 1 }])
})
