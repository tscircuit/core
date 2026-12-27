import { expect, test } from "bun:test"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("preserves layer and knockout props for imported silkscreen text and PCB notes", async () => {
  const { circuit: sourceCircuit } = getTestFixture()
  sourceCircuit.add(
    <board width="20mm" height="20mm" routingDisabled schematicDisabled>
      <resistor name="R1" resistance="1k" footprint="0402" layer="bottom" />
      <silkscreentext
        text="BOT_KO"
        layer="bottom"
        pcbX={0}
        pcbY={4}
        isKnockout
        knockoutPadding={0.3}
      />
      <pcbnotetext text="BOT_NOTE" layer="bottom" pcbX={-4} pcbY={-3} />
      <pcbnoterect
        layer="bottom"
        pcbX={0}
        pcbY={-3}
        width={2}
        height={1}
        strokeWidth={0.1}
      />
      <pcbnoteline
        layer="bottom"
        x1={2}
        y1={-3}
        x2={5}
        y2={-3}
        strokeWidth={0.1}
      />
      <pcbnotepath
        layer="bottom"
        route={[
          { x: -5, y: -6 },
          { x: -2, y: -6 },
          { x: -2, y: -4 },
        ]}
        strokeWidth={0.1}
      />
    </board>,
  )
  await sourceCircuit.renderUntilSettled()
  const sourceCircuitJson = sourceCircuit.getCircuitJson()

  const { circuit: importedCircuit } = getTestFixture()
  importedCircuit.add(
    <board width="20mm" height="20mm" routingDisabled schematicDisabled>
      <subcircuit name="S1" circuitJson={sourceCircuitJson} />
    </board>,
  )
  await importedCircuit.renderUntilSettled()

  const silkscreenTexts = importedCircuit.db.pcb_silkscreen_text.list()
  const r1Text = silkscreenTexts.find((t) => t.text === "R1")
  expect(r1Text).toBeDefined()
  expect(r1Text!.layer).toBe("bottom")

  const botKoText = silkscreenTexts.find((t) => t.text === "BOT_KO")
  expect(botKoText).toBeDefined()
  expect(botKoText!.layer).toBe("bottom")
  expect(botKoText!.is_knockout).toBe(true)
  expect(botKoText!.knockout_padding).toEqual({
    left: 0.3,
    right: 0.3,
    top: 0.3,
    bottom: 0.3,
  })

  const noteTexts = importedCircuit.db.pcb_note_text.list()
  expect(noteTexts.length).toBeGreaterThan(0)
  for (const note of noteTexts) {
    expect(note.layer).toBe("bottom")
  }

  const noteRects = importedCircuit.db.pcb_note_rect.list()
  expect(noteRects.length).toBeGreaterThan(0)
  for (const note of noteRects) {
    expect(note.layer).toBe("bottom")
  }

  const noteLines = importedCircuit.db.pcb_note_line.list()
  expect(noteLines.length).toBeGreaterThan(0)
  for (const note of noteLines) {
    expect(note.layer).toBe("bottom")
  }

  const notePaths = importedCircuit.db.pcb_note_path.list()
  expect(notePaths.length).toBeGreaterThan(0)
  for (const note of notePaths) {
    expect(note.layer).toBe("bottom")
  }
})
