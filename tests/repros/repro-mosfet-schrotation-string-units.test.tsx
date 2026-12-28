import { expect, test } from "bun:test"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("repro: mosfet with symbolGateSide and string schRotation fails with NaN rotation error", () => {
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

  const errors = circuit.db.source_failed_to_create_component_error.list()

  // getMosfetSchematicSymbolName() calls Number(props.schRotation ?? 0) on raw props,
  // so valid string rotations parse to NaN and fail component creation.
  expect(errors.map((e) => e.component_name)).toEqual([
    "Q_DEG",
    "Q_CW",
    "Q_RAD",
  ])
  for (const err of errors) {
    expect(err.message).toContain(
      "Schematic rotation NaN is not supported for Mosfet",
    )
  }
})
