import { expect, test } from "bun:test"
import { convertCircuitJsonToPcbSvg } from "circuit-to-svg"
import type { AutoroutingEndEvent } from "lib/events"
import type { FanoutTracePath } from "lib/index"
import { getPcbSvgPixelParity } from "tests/fixtures/get-pcb-svg-pixel-parity"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

type Circuit = ReturnType<typeof getTestFixture>["circuit"]

/** Splits text at spaces into lines of at most 60 characters. */
const wrapText = (text: string) => text.match(/.{1,60}(?: |$)/g) ?? []

/** Labels every routed via and writes what the route export returned. */
function addRouteExportNotes(circuit: Circuit, event: AutoroutingEndEvent) {
  const note = {
    layer: "top",
    font: "tscircuit2024",
    anchor_alignment: "center",
  } as const
  for (const via of circuit.db.pcb_via.list()) {
    circuit.db.pcb_note_text.insert({
      ...note,
      text: "via to GND plane",
      font_size: 0.3,
      anchor_position: { x: via.x, y: via.y - 0.6 },
    })
  }
  let color = "#55dd88"
  if (event.pcbTracePathsUnavailableReason !== undefined) color = "#ff6666"
  circuit.db.pcb_note_text.insert({
    ...note,
    text: `Saved PCB paths: ${event.pcbTracePaths?.length ?? 0}`,
    font_size: 0.6,
    color,
    anchor_position: { x: 0, y: -2.6 },
  })
  const exportError = wrapText(
    `Export error: ${event.pcbTracePathsUnavailableReason ?? "none"}`,
  )
  for (const [index, text] of exportError.entries()) {
    circuit.db.pcb_note_text.insert({
      ...note,
      text,
      font_size: 0.28,
      color,
      anchor_position: { x: 0, y: -3.4 - index * 0.5 },
    })
  }
}

test("saved routes round-trip vias that end on an unbroken plane", async () => {
  const board = (pcbTracePaths?: FanoutTracePath[]) => (
    <board
      width={12}
      height={9}
      layers={4}
      routeRemaining={false}
      schematicDisabled
    >
      <testpoint name="A" footprintVariant="pad" pcbX={-3} />
      <testpoint name="B" footprintVariant="pad" pcbX={3} />
      <copperpour connectsTo="net.GND" layer="inner1" unbroken />
      <net name="GND" routingPhaseIndex={0} />
      <autoroutingphase phaseIndex={0} pcbTracePaths={pcbTracePaths} />
      <trace from="A.1" to="net.GND" />
      <trace from="B.1" to="net.GND" />
      <pcbnotetext
        text="inner1 is an unbroken GND plane"
        pcbY={3.8}
        fontSize={0.45}
      />
      <pcbnotetext
        text="GND pads A and B each reach it through a via"
        pcbY={3.1}
        fontSize={0.35}
      />
    </board>
  )
  const { circuit } = getTestFixture()
  const routingEvents: AutoroutingEndEvent[] = []
  circuit.on("autorouting:end", (event) => routingEvents.push(event))
  circuit.add(board())
  await circuit.renderUntilSettled()

  expect(routingEvents).toHaveLength(1)
  const savedPaths = routingEvents[0]?.pcbTracePaths
  expect(savedPaths).toHaveLength(2)

  const { circuit: replay } = getTestFixture()
  replay.add(board(savedPaths))
  await replay.renderUntilSettled()
  expect(replay.db.pcb_autorouting_error.list()).toEqual([])
  expect(replay.db.pcb_trace_error.list()).toEqual([])
  expect(
    getPcbSvgPixelParity(
      convertCircuitJsonToPcbSvg(circuit.getCircuitJson()),
      convertCircuitJsonToPcbSvg(replay.getCircuitJson()),
    ).foregroundParityPercent,
  ).toBeGreaterThanOrEqual(99.9)
  addRouteExportNotes(replay, routingEvents[0]!)
  await expect(replay).toMatchPcbSnapshot(import.meta.path)
})
