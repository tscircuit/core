import { expect, test } from "bun:test"
import type { AutoroutingEndEvent } from "lib/events"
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

test("export omits saved paths that end in vias to an unbroken plane", async () => {
  const { circuit } = getTestFixture()
  const routingEvents: AutoroutingEndEvent[] = []
  circuit.on("autorouting:end", (event) => routingEvents.push(event))

  circuit.add(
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
      <autoroutingphase phaseIndex={0} />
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
    </board>,
  )
  await circuit.renderUntilSettled()

  expect(circuit.db.pcb_autorouting_error.list()).toEqual([])
  expect(circuit.db.pcb_trace.list()).toHaveLength(2)
  expect(circuit.db.pcb_via.list()).toHaveLength(2)
  expect(routingEvents).toHaveLength(1)
  expect(routingEvents[0]?.pcbTracePaths).toBeUndefined()
  expect(routingEvents[0]?.pcbTracePathsUnavailableReason).toContain(
    "must end at another connection endpoint",
  )
  addRouteExportNotes(circuit, routingEvents[0]!)
  await expect(circuit).toMatchPcbSnapshot(import.meta.path)
})
