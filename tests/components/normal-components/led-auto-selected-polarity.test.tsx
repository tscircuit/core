import { expect, test } from "bun:test"
import type { Led } from "lib/components/normal-components/Led"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("automatic LED polarity follows the selected part and preserves an authored pin order", async () => {
  const { circuit } = getTestFixture({
    platform: {
      partsEngine: {
        findPart: async () => ({ jlcpcb: ["C3030991"] }),
        fetchPartCircuitJson: async () => [
          {
            type: "source_port",
            source_port_id: "k",
            source_component_id: "led",
            name: "K",
            pin_number: 1,
          },
          {
            type: "source_port",
            source_port_id: "a",
            source_component_id: "led",
            name: "A",
            pin_number: 2,
          },
        ],
      },
    },
  })

  circuit.add(
    <board width="14mm" height="8mm">
      <led name="D1" color="red" footprint="0603" pcbX={-3} />
      <led
        name="D2"
        color="red"
        footprint="0603"
        pinLabels={{ pin1: "anode", pin2: "cathode" }}
        pcbX={3}
      />
      <trace from="D1.anode" to="D2.cathode" />
      <trace from="D1.cathode" to="D2.anode" />
    </board>,
  )
  await circuit.renderUntilSettled()

  const automatic = circuit.selectOne(".D1") as Led
  const explicit = circuit.selectOne(".D2") as Led
  expect(automatic.anode.props.pinNumber).toBe(2)
  expect(automatic.cathode.props.pinNumber).toBe(1)
  expect(circuit.db.source_component_misconfigured_error.list()).toMatchObject([
    { source_component_ids: [explicit.source_component_id] },
  ])
  expect(circuit.db.source_trace.list()).toContainEqual(
    expect.objectContaining({
      connected_source_port_ids: [
        automatic.anode.source_port_id,
        explicit.cathode.source_port_id,
      ],
    }),
  )
  expect(circuit).toMatchPcbSnapshot(import.meta.path)
})
