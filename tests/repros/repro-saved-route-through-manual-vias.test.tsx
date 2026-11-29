import { expect, test } from "bun:test"
import type { AutoroutingEndEvent } from "lib/events"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

type Circuit = ReturnType<typeof getTestFixture>["circuit"]

/** Splits text at spaces into lines of at most `maxLength` characters. */
function wrapText(text: string, maxLength: number): string[] {
  const lines: string[] = []
  let line = ""
  for (const word of text.split(" ")) {
    if (line && `${line} ${word}`.length > maxLength) {
      lines.push(line)
      line = word
      continue
    }
    line = `${line} ${word}`.trim()
  }
  lines.push(line)
  return lines
}

/** Writes the routed result onto the board: a summary at the top and a label under each through_obstacle crossing. Spaces become two non-breaking spaces because the PCB font's space is narrow and SVG collapses repeated spaces. */
function addRouteExportNotes({
  circuit,
  event,
}: { circuit: Circuit; event: AutoroutingEndEvent }) {
  const note = { layer: "top", font: "tscircuit2024", font_size: 0.3 } as const
  const route = event.simpleRouteJson.traces?.[0]?.route ?? []
  let crossingCount = 0
  for (const point of route) {
    if (point.route_type !== "through_obstacle") continue
    crossingCount++
    circuit.db.pcb_note_text.insert({
      ...note,
      text: `through_obstacle\u00a0\u00a0${crossingCount}`,
      font_size: 0.25,
      anchor_position: { x: point.start.x, y: point.start.y - 0.8 },
      anchor_alignment: "center",
    })
  }
  const lines = [
    `${crossingCount} through_obstacle crossings`,
    `saved paths: ${event.pcbTracePaths?.length ?? 0}`,
    ...wrapText(event.pcbTracePathsUnavailableReason ?? "no export error", 30),
  ]
  for (const [index, text] of lines.entries()) {
    circuit.db.pcb_note_text.insert({
      ...note,
      text: text.replaceAll(" ", "\u00a0\u00a0"),
      anchor_position: { x: 0, y: 2.5 - index * 0.5 },
      anchor_alignment: "center",
    })
  }
}

test("save a GND route through two manually placed vias", async () => {
  const { circuit } = getTestFixture()
  const completed: AutoroutingEndEvent[] = []
  circuit.on("autorouting:end", (event) =>
    completed.push(structuredClone(event)),
  )
  const footprint = (
    <footprint>
      <smtpad portHints={["pin1"]} width={0.8} height={0.8} shape="rect" />
    </footprint>
  )

  circuit.add(
    <board width={8} height={6} layers={2} schematicDisabled isViaInPadAllowed>
      <chip name="U1" pcbX={-2} footprint={footprint} />
      <chip name="U2" pcbX={2} footprint={footprint} />
      <trace from="U1.pin1" to="net.GND" />
      <trace from="U2.pin1" to="net.GND" />
      <via
        pcbX={-2}
        holeDiameter={0.2}
        outerDiameter={0.6}
        connectsTo="net.GND"
      />
      <via
        pcbX={2}
        holeDiameter={0.2}
        outerDiameter={0.6}
        connectsTo="net.GND"
      />
    </board>,
  )
  await circuit.renderUntilSettled()

  expect(completed).toHaveLength(1)
  expect(
    completed[0]!.simpleRouteJson.traces?.[0]?.route.map(
      (point) => point.route_type,
    ),
  ).toEqual([
    "wire",
    "through_obstacle",
    "wire",
    "wire",
    "through_obstacle",
    "wire",
  ])
  expect(completed[0]!.pcbTracePathsUnavailableReason).toBe(
    "Only port-anchored wire/via routes can be saved",
  )
  addRouteExportNotes({ circuit, event: completed[0]! })
  await expect(circuit).toMatchPcbSnapshot(import.meta.path)
})
