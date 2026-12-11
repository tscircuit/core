import { expect, test } from "bun:test"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("repro: two pins with their own netlabel get no trace between them", async () => {
  const { circuit } = getTestFixture({ platform: { pcbDisabled: true } })

  // Each capacitor has its own GND label, placed on its pin2.
  circuit.add(
    <board>
      <schematictext
        text="C1.pin2 and C2.pin2 each have their own GND label."
        schX={0.5}
        schY={1.05}
        fontSize={0.12}
      />
      <schematictext
        text="No wire is expected between them."
        schX={0.5}
        schY={0.85}
        fontSize={0.12}
      />
      <capacitor
        name="C1"
        capacitance="100nF"
        schX={0}
        schY={0}
        schRotation={-90}
      />
      <capacitor
        name="C2"
        capacitance="100nF"
        schX={1}
        schY={-0.5}
        schRotation={-90}
      />
      <netlabel net="GND" connectsTo="C1.pin2" schX={0} schY={-0.3} />
      <netlabel net="GND" connectsTo="C2.pin2" schX={1} schY={-0.8} />
    </board>,
  )

  await circuit.renderUntilSettled()

  // Each pin is connected by its own label, so nothing is kept of the
  // C1.pin2 - C2.pin2 route.
  expect(circuit.db.schematic_trace.list()).toHaveLength(0)

  expect(circuit).toMatchSchematicSnapshot(import.meta.path)
})
