import { expect, test } from "bun:test"
import { AntmicroUsbcPowerAdapterUsbPdSheet } from "tests/fixtures/antmicro-usbc-power-adapter/usb-pd-sheet"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test.failing(
  "Antmicro USB PD sheet with empty connections targets renders and reports each pin",
  async () => {
    const { circuit } = getTestFixture()
    circuit.pcbDisabled = true

    circuit.add(<AntmicroUsbcPowerAdapterUsbPdSheet />)
    await circuit.renderUntilSettled()

    expect(circuit.db.source_component.list()).toHaveLength(43)
    expect(circuit.db.source_trace.list()).toHaveLength(133)

    const componentsByName = new Map(
      circuit.db.source_component
        .list()
        .map((component) => [component.name, component]),
    )
    const expectedEmptyPins = [
      ["U1", "pin3"],
      ["U6", "pin1"],
      ["U6", "pin10"],
      ["J1", "A6"],
      ["J1", "A7"],
      ["J1", "A8"],
      ["J1", "B6"],
      ["J1", "B7"],
      ["J1", "B8"],
    ]
    const errors = circuit.db.source_component_misconfigured_error.list()
    expect(errors).toHaveLength(expectedEmptyPins.length)

    expectedEmptyPins.forEach(([componentName, pinName], index) => {
      const component = componentsByName.get(componentName)
      expect(component).toBeDefined()

      const error = errors[index]
      expect(error.error_type).toBe("source_component_misconfigured_error")
      expect(error.source_component_ids).toEqual([
        component!.source_component_id,
      ])
      expect(error.message).toContain(componentName)
      expect(error.message).toContain("empty connections target")
      expect(error.message).toContain(`"${pinName}"`)
    })

    await expect(circuit).toMatchSchematicSnapshot(import.meta.path)
  },
  120_000,
)
