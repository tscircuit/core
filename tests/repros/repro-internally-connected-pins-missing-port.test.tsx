import { expect, test } from "bun:test"
import { source_invalid_component_property_error } from "circuit-json"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("internallyConnectedPins referencing a missing port reports a source error", async () => {
  const { circuit } = getTestFixture()

  circuit.add(
    <board width="20mm" height="20mm">
      <chip
        name="U1"
        footprint="soic8"
        internallyConnectedPins={[
          [1, 2],
          [3, 9],
        ]}
      />
    </board>,
  )

  await circuit.renderUntilSettled()

  const errors = circuit.db.source_invalid_component_property_error.list()
  expect(errors).toHaveLength(1)
  expect(
    source_invalid_component_property_error.safeParse(errors[0]).success,
  ).toBe(true)
  expect(errors[0].property_name).toBe("internallyConnectedPins")
  expect(errors[0].message).toBe(
    'internallyConnectedPins on chip "U1" references "pin9", but the component has no port with that name',
  )

  const internalConnections =
    circuit.db.source_component_internal_connection.list()
  expect(internalConnections).toHaveLength(1)
  expect(internalConnections[0].source_port_ids).toHaveLength(2)

  await expect(circuit).toMatchPcbSnapshot(import.meta.path, {
    shouldDrawErrors: true,
  })
})
