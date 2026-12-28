import { expect, test } from "bun:test"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("mosfet with symbolGateSide parses string schRotation units and cw direction", () => {
  const { circuit } = getTestFixture()

  circuit.add(
    <board width="30mm" height="10mm" schAutoLayoutEnabled>
      <mosfet
        name="Q_DEG"
        channelType="n"
        mosfetMode="enhancement"
        symbolGateSide="top"
        schRotation="90deg"
      />
      <mosfet
        name="Q_CW"
        channelType="n"
        mosfetMode="enhancement"
        symbolGateSide="top"
        schRotation="90cw"
      />
      <mosfet
        name="Q_RAD"
        channelType="n"
        mosfetMode="enhancement"
        symbolGateSide="top"
        schRotation="1.5707963267948966rad"
      />
    </board>,
  )

  circuit.render()

  expect(circuit.db.source_failed_to_create_component_error.list()).toEqual([])

  const symbolByName = (name: string) => {
    const source = circuit.db.source_component
      .list()
      .find((c) => c.name === name)!
    return circuit.db.schematic_component
      .list()
      .find((c) => c.source_component_id === source.source_component_id)!
      .symbol_name
  }

  expect(symbolByName("Q_DEG")).toBe(
    "n_channel_e_mosfet_transistor_gate_top_drain_right",
  )
  // "90cw" parses to -90 deg (270 deg), whose baseline has drain on the left
  expect(symbolByName("Q_CW")).toBe(
    "n_channel_e_mosfet_transistor_gate_top_drain_left",
  )
  expect(symbolByName("Q_RAD")).toBe(
    "n_channel_e_mosfet_transistor_gate_top_drain_right",
  )
})

test("mosfet with symbolGateSide still rejects non-90-degree string schRotation", () => {
  const { circuit } = getTestFixture()

  circuit.add(
    <board width="10mm" height="10mm">
      <mosfet
        name="Q_BAD"
        channelType="n"
        mosfetMode="enhancement"
        symbolGateSide="top"
        schRotation="45deg"
      />
    </board>,
  )

  circuit.render()

  const errors = circuit.db.source_failed_to_create_component_error.list()
  expect(errors.length).toBe(1)
  expect(errors[0].message).toContain(
    "Schematic rotation 45 is not supported for Mosfet",
  )
})
