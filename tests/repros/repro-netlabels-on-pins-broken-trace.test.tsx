import { expect, test } from "bun:test"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("repro: two pins with their own netlabel get a trace made of two separate stubs", async () => {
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

  // One schematic_trace is left over from the C1.pin2 - C2.pin2 route. Its two
  // edges are 0.08 long stubs at the two pins: the first ends at (0, -0.38) and
  // the second starts at (1, -0.88), so the edges do not form a path.
  const schematicTraces = circuit.db.schematic_trace.list()
  expect(schematicTraces).toHaveLength(1)
  const [firstStub, secondStub] = schematicTraces[0]!.edges
  expect(schematicTraces[0]!.edges).toHaveLength(2)
  expect(firstStub!.to.x).toBeCloseTo(0)
  expect(firstStub!.to.y).toBeCloseTo(-0.38)
  expect(secondStub!.from.x).toBeCloseTo(1)
  expect(secondStub!.from.y).toBeCloseTo(-0.88)

  expect(circuit).toMatchSchematicSnapshot(import.meta.path)
})
