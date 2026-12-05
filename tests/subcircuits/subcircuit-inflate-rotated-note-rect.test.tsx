import { expect, test } from "bun:test"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("inflating a 90-degree rotated component preserves note and fabrication rect dimensions", async () => {
  const { circuit: sourceCircuit } = getTestFixture({
    platform: { schematicDisabled: true },
  })

  sourceCircuit.add(
    <board width={20} height={20} routingDisabled>
      <chip
        name="U1"
        pcbX={2}
        pcbY={-1}
        pcbRotation={90}
        pinLabels={{ pin1: "A", pin2: "B" }}
        footprint={
          <footprint>
            <smtpad
              pcbX={-2.5}
              pcbY={0}
              width={1}
              height={1}
              shape="rect"
              portHints={["pin1"]}
            />
            <smtpad
              pcbX={2.5}
              pcbY={0}
              width={1}
              height={1}
              shape="rect"
              portHints={["pin2"]}
            />
            <pcbnoterect width={8} height={3} strokeWidth={0.15} />
            <fabricationnoterect width={7} height={2} strokeWidth={0.15} />
          </footprint>
        }
      />
    </board>,
  )

  await sourceCircuit.renderUntilSettled()
  const originalCircuitJson = sourceCircuit.getCircuitJson()

  const originalNoteRect = sourceCircuit.db.pcb_note_rect.list()[0]!
  const originalFabRect = sourceCircuit.db.pcb_fabrication_note_rect.list()[0]!
  expect({
    width: originalNoteRect.width,
    height: originalNoteRect.height,
  }).toEqual({
    width: 3,
    height: 8,
  })
  expect({
    width: originalFabRect.width,
    height: originalFabRect.height,
  }).toEqual({
    width: 2,
    height: 7,
  })

  const { circuit: inflatedCircuit } = getTestFixture({
    platform: { schematicDisabled: true },
  })
  inflatedCircuit.add(
    <board width={20} height={20} routingDisabled>
      <subcircuit circuitJson={originalCircuitJson} />
    </board>,
  )

  await inflatedCircuit.renderUntilSettled()

  const inflatedNoteRect = inflatedCircuit.db.pcb_note_rect.list()[0]!
  const inflatedFabRect =
    inflatedCircuit.db.pcb_fabrication_note_rect.list()[0]!

  expect({
    width: inflatedNoteRect.width,
    height: inflatedNoteRect.height,
  }).toEqual({
    width: 3,
    height: 8,
  })
  expect(inflatedNoteRect.center.x).toBeCloseTo(originalNoteRect.center.x, 6)
  expect(inflatedNoteRect.center.y).toBeCloseTo(originalNoteRect.center.y, 6)

  expect({
    width: inflatedFabRect.width,
    height: inflatedFabRect.height,
  }).toEqual({
    width: 2,
    height: 7,
  })
})
