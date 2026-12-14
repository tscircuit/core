import { expect, test } from "bun:test"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("TPS63031 firmware control cannot be replaced by a permanent supply tie", async () => {
  const { circuit } = getTestFixture({ platform: { pcbDisabled: true } })
  circuit.add(
    <board>
      <chip
        name="U2"
        manufacturerPartNumber="TPS63031"
        pinLabels={{ pin1: "VOUT", pin5: "VIN", pin6: "EN", pin9: "GND" }}
        pinAttributes={{
          EN: {
            isSoftwareControl: true,
            firmwareControlMode: "firmware_controlled",
            controlledPowerPins: ["VOUT"],
          },
          VOUT: { providesPower: true },
          VIN: { requiresPower: true },
          GND: { requiresGround: true },
        }}
        connections={{ EN: "U2.VIN" }}
        schWidth={3}
        schHeight={2}
      />
      <net name="BATTERY" isPower />
      <trace from="U2.VIN" to="net.BATTERY" />
    </board>,
  )
  await circuit.renderUntilSettled()
  expect(
    circuit
      .getCircuitJson()
      .filter((elm) => elm.type === "source_firmware_compatibility_error"),
  ).toMatchObject([{ rule: "control_connection_invalid" }])
  expect(circuit).toMatchSchematicSnapshot(import.meta.path)
})
