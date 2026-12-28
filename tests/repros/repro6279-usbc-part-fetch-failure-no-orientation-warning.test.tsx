import { expect, test } from "bun:test"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("usb_c connector skips connector orientation warning when part fetch fails", async () => {
  const { circuit } = getTestFixture({
    platform: {
      partsEngine: {
        findPart: async () => ({
          jlcpcb: ["C456012"],
        }),
        fetchPartCircuitJson: async () => {
          throw new Error(
            'EasyEDA API rate limit exceeded while searching for "C456012" (HTTP 403).',
          )
        },
      },
    },
  })

  circuit.add(
    <board width="30mm" height="20mm" routingDisabled>
      <connector name="J1" standard="usb_c" pcbX={0} pcbY={-4} />
    </board>,
  )

  await circuit.renderUntilSettled()

  const circuitJson = circuit.getCircuitJson()
  const pcbComponent = circuit.db.pcb_component.list()[0]

  const partNotFoundWarnings = circuitJson.filter(
    (el) => el.type === "source_part_not_found_warning",
  )
  expect(partNotFoundWarnings).toHaveLength(1)

  expect(pcbComponent?.cable_insertion_center).toBeUndefined()

  const orientationWarnings = circuitJson.filter(
    (el) => el.type === "pcb_connector_not_in_accessible_orientation_warning",
  )
  expect(orientationWarnings).toHaveLength(0)
})

test("J-prefixed chip without resolved footprint skips connector orientation warning", async () => {
  const { circuit } = getTestFixture()

  circuit.add(
    <board width="30mm" height="20mm" routingDisabled>
      <chip
        name="J1"
        pcbX={0}
        pcbY={-4}
        pinLabels={{ pin1: ["VCC"], pin2: ["GND"] }}
      />
    </board>,
  )

  await circuit.renderUntilSettled()

  const orientationWarnings = circuit
    .getCircuitJson()
    .filter(
      (el) => el.type === "pcb_connector_not_in_accessible_orientation_warning",
    )
  expect(orientationWarnings).toHaveLength(0)
})
