import { expect, test } from "bun:test"
import type { PcbNoteText } from "circuit-json"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("snapshot: missing component error omits child combinator", async () => {
  const { circuit } = getTestFixture()
  circuit.schematicDisabled = true
  circuit.add(
    <board width={90} height={24} routingDisabled>
      <trace from=".R9 > .pin1" to="net.SIGNAL" />
      <pcbnotetext
        pcbY={9}
        fontSize={1.2}
        color="#f4f4f4"
        text="R9 is intentionally absent: name the missing component selector"
      />
    </board>,
  )
  await circuit.renderUntilSettled()
  const errors = circuit.db.source_trace_not_connected_error.list()
  expect(errors).toHaveLength(1)

  const sentences = errors.flatMap((error) => error.message.split(". "))
  // Review annotations use board-world points in mm (+X right, +Y up).
  const notes: PcbNoteText[] = sentences.map((text, index) => ({
    type: "pcb_note_text",
    pcb_note_text_id: `pcb_note_text_trace_port_error_${index}`,
    text,
    anchor_position: { x: 0, y: 4 - index * 3 },
    anchor_alignment: "center",
    font: "tscircuit2024",
    font_size: 1.5,
    layer: "top",
    color: "#f4f4f4",
  }))
  await expect([...circuit.getCircuitJson(), ...notes]).toMatchPcbSnapshot(
    import.meta.path,
    {
      width: 1200,
      matchBoardAspectRatio: true,
      drawPaddingOutsideBoard: false,
    },
  )
})
