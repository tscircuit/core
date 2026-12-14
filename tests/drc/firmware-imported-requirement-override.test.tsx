import { expect, test } from "bun:test"
import { getChipPinMetadataFixture } from "tests/fixtures/get-chip-pin-metadata-fixture"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("explicit project flags cannot remove a required imported reference capacitor", async () => {
  const { partsEngine } = getChipPinMetadataFixture([
    { requires_decoupling_capacitor: true, decoupling_ground_pin: "VSS" },
    { requires_ground: true },
  ])
  const { circuit } = getTestFixture({ platform: { pcbDisabled: true } })
  circuit.add(
    <board partsEngine={partsEngine}>
      <chip
        name="U1"
        footprint="jlcpcb:C_TEST"
        supplierPartNumbers={{ jlcpcb: ["C_TEST"] }}
        pinLabels={{ pin1: "VREF", pin2: "VSS" }}
        pinAttributes={{ VREF: { requiresDecouplingCapacitor: false } }}
        schWidth={3}
        schHeight={2}
      />
    </board>,
  )
  await circuit.renderUntilSettled()
  expect(
    circuit
      .getCircuitJson()
      .filter(
        (element) => element.type === "source_firmware_compatibility_error",
      ),
  ).toMatchObject([{ rule: "required_capacitor_missing" }])
  expect(circuit).toMatchSchematicSnapshot(import.meta.path)
})
