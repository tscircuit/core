import { expect, test } from "bun:test"
import { fp } from "@tscircuit/footprinter"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("potentiometer source pin_variant follows a 3-pin library footprint that loads later", async () => {
  const { circuit } = getTestFixture({
    platform: {
      footprintLibraryMap: {
        kicad: async () => ({
          footprintCircuitJson: fp.string("potentiometer").soup() as any,
        }),
      },
    },
  })

  circuit.add(
    <board width="20mm" height="20mm" routingDisabled>
      <potentiometer
        name="RV1"
        maxResistance="10k"
        footprint="kicad:Potentiometer_THT"
      />
    </board>,
  )

  await circuit.renderUntilSettled()

  const sourceComponent = circuit.db.source_component.list()[0] as any
  expect(sourceComponent.pin_variant).toBe("three_pin")
})
