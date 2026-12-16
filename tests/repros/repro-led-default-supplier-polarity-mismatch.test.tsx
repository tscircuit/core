import { expect, test } from "bun:test"
import type { PartsEngine } from "@tscircuit/props"
import type { AnyCircuitElement } from "circuit-json"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

// Minimal stand-in for the EasyEDA circuit json of jlcpcb:C3030991
// (Wurth 150060RS75000, red 0603 LED). Per the datasheet and the EasyEDA
// data, pin 1 is the cathode ("K") and pin 2 is the anode ("A").
const cathodeFirstLedCircuitJson = [
  {
    type: "source_port",
    source_port_id: "supplier_source_port_1",
    source_component_id: "supplier_source_component_1",
    name: "pin1",
    pin_number: 1,
    port_hints: ["pin1", "K"],
  },
  {
    type: "source_port",
    source_port_id: "supplier_source_port_2",
    source_component_id: "supplier_source_component_1",
    name: "pin2",
    pin_number: 2,
    port_hints: ["pin2", "A"],
  },
] as AnyCircuitElement[]

test("repro #5565: plain <led footprint='0603' color='red' /> errors because the auto-selected part has pin 1 = cathode", async () => {
  const partsEngine: PartsEngine = {
    findPart: () => ({ jlcpcb: ["C3030991"] }),
    fetchPartCircuitJson: () => cathodeFirstLedCircuitJson,
  }
  const { circuit } = getTestFixture({
    platform: { partsEngine, enablePartOrientationAnalysis: true },
  })

  // Same board as the issue: no pinLabels, nothing wrong in the user's code.
  circuit.add(
    <board width="12mm" height="8mm">
      <resistor name="R1" resistance="330" footprint="0603" pcbX={-3} />
      <led name="D1" color="red" footprint="0603" pcbX={3} />
      <trace from="R1.pin2" to="D1.anode" />
      <trace from="R1.pin1" to="D1.cathode" />
    </board>,
  )

  await circuit.renderUntilSettled()

  const led = circuit.db.source_component.list().find((c) => c.name === "D1")!
  expect(led.supplier_part_numbers?.jlcpcb).toEqual(["C3030991"])

  // CURRENT (wrong): <led> keeps its default pin 1 = anode even though the
  // part it picked has pin 1 = cathode. Expected: pin 1 = cathode, pin 2 = anode.
  const ledPorts = circuit.db.source_port.list({
    source_component_id: led.source_component_id,
  })
  const pin1 = ledPorts.find((p) => p.pin_number === 1)!
  const pin2 = ledPorts.find((p) => p.pin_number === 2)!
  expect(pin1.port_hints).toContain("anode")
  expect(pin2.port_hints).toContain("cathode")

  // CURRENT (wrong): the build fails with a misconfiguration error.
  // Expected: no error for a plain <led> without pinLabels.
  const errors = circuit.db.source_component_misconfigured_error.list()
  expect(errors).toHaveLength(1)
  expect(errors[0]!.source_component_ids).toEqual([led.source_component_id])
  expect(errors[0]!.source_port_ids).toEqual([pin1.source_port_id])
  expect(errors[0]!.message).toContain(
    'name=".D1" /> maps pin 1 to the anode, but supplier part jlcpcb:C3030991 maps pin 1 to the cathode.',
  )
})
