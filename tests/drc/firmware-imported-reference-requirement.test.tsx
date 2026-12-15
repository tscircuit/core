import { expect, test } from "bun:test"
import { getChipPinMetadataFixture } from "tests/fixtures/get-chip-pin-metadata-fixture"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("imported reference requirements reach DRC without repeating pinAttributes in TSX", async () => {
  const { partsEngine, importedCircuitJson } = getChipPinMetadataFixture([
    {
      requires_decoupling_capacitor: true,
      decoupling_ground_pin: "VSS",
      min_decoupling_capacitance: 0.7e-6,
    },
    { requires_ground: true },
  ])
  const original = structuredClone(importedCircuitJson)
  const { circuit } = getTestFixture({ platform: { pcbDisabled: true } })
  circuit.add(
    <board partsEngine={partsEngine}>
      <chip
        name="U1"
        footprint="jlcpcb:C_TEST"
        supplierPartNumbers={{ jlcpcb: ["C_TEST"] }}
        pinLabels={{ pin1: "VREF", pin2: "VSS" }}
        schWidth={3}
        schHeight={2}
      />
    </board>,
  )
  await circuit.renderUntilSettled()
  expect(
    circuit
      .getCircuitJson()
      .filter((elm) => elm.type === "source_firmware_compatibility_warning"),
  ).toMatchObject([{ rule: "required_capacitor_missing" }])
  expect(importedCircuitJson).toEqual(original)
  expect(circuit).toMatchSchematicSnapshot(import.meta.path)
})
