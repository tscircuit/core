import { expect, test } from "bun:test"
import type { PcbNoteText } from "circuit-json"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("snapshot: missing via ports identify V1 and nested V2", async () => {
  const { circuit } = getTestFixture()
  circuit.schematicDisabled = true
  circuit.add(
    <board width={90} height={32} layers={2} routingDisabled>
      <via name="V1" pcbX={-22} pcbY={7} fromLayer="top" toLayer="bottom" />
      <group name="G1" pcbX={22} pcbY={7}>
        <via name="V2" fromLayer="top" toLayer="bottom" />
      </group>
      <trace from=".V1 > .inner1" to="net.SIGNAL1" />
      <trace from=".G1>.V2>.inner2" to="net.SIGNAL2" />
      <pcbnotetext
        pcbY={12}
        fontSize={1.2}
        color="#f4f4f4"
        text="Two-layer vias: inner1 / inner2 intentionally do not exist"
      />
      <pcbnotetext
        pcbX={-22}
        pcbY={9}
        fontSize={1.2}
        color="#f4f4f4"
        text="V1: top, bottom"
      />
      <pcbnotetext
        pcbX={22}
        pcbY={9}
        fontSize={1.2}
        color="#f4f4f4"
        text="G1 > V2: top, bottom"
      />
    </board>,
  )
  await circuit.renderUntilSettled()
  const errors = circuit.db.source_trace_not_connected_error.list()
  expect(errors).toHaveLength(2)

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
