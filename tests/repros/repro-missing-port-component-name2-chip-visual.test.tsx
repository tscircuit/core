import { expect, test } from "bun:test"
import type { PcbNoteText } from "circuit-json"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("snapshot: missing chip port identifies U1 and its pins", async () => {
  const { circuit } = getTestFixture()
  circuit.schematicDisabled = true
  circuit.add(
    <board width={90} height={30} routingDisabled>
      <chip
        name="U1"
        footprint="soic8"
        pinLabels={{ pin1: "VCC", pin2: "GND" }}
        pcbX={-32}
        pcbY={8}
      />
      <trace from=".U1 > .NOPE" to="net.SIGNAL" />
      <pcbnotetext
        pcbY={12}
        fontSize={1.2}
        color="#f4f4f4"
        text="U1 has eight pins, including VCC and GND; NOPE is absent"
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
