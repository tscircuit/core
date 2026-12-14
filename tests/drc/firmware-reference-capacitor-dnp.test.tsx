import { expect, test } from "bun:test"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("an unpopulated reference capacitor cannot satisfy firmware requirements in a source-only build", async () => {
  const { circuit } = getTestFixture({ platform: { pcbDisabled: true } })
  circuit.add(
    <board>
      <chip
        name="U1"
        manufacturerPartNumber="MSPM0G3507"
        pinLabels={{ pin27: "VREFP", pin5: "VSS" }}
        pinAttributes={{
          VREFP: {
            requiresDecouplingCapacitor: true,
            decouplingGroundPin: "VSS",
            minDecouplingCapacitance: "0.7uF",
            maxDecouplingCapacitance: "1.15uF",
          },
          VSS: { requiresGround: true },
        }}
        schWidth={3}
        schHeight={2}
      />
      <capacitor
        name="C_REF_DNP"
        capacitance="1uF"
        footprint="0402"
        doNotPlace
        schX={-3}
        schY={-2}
        connections={{ pin1: "U1.VREFP", pin2: "U1.VSS" }}
      />
      <net name="GND" isGround />
      <trace from="U1.VSS" to="net.GND" />
    </board>,
  )
  await circuit.renderUntilSettled()
  expect(
    circuit.db.source_port
      .list()
      .find((port) => port.requires_decoupling_capacitor === true),
  ).toMatchObject({
    requires_decoupling_capacitor: true,
    min_decoupling_capacitance: 0.7e-6,
  })
  expect(
    circuit
      .getCircuitJson()
      .filter((elm) => elm.type === "source_firmware_compatibility_error"),
  ).toMatchObject([{ rule: "required_capacitor_missing" }])
  expect(circuit).toMatchSchematicSnapshot(import.meta.path)
})
