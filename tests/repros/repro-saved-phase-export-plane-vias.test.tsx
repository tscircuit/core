import { expect, test } from "bun:test"
import { convertCircuitJsonToPcbSvg } from "circuit-to-svg"
import type { AutoroutingEndEvent } from "lib/events"
import type { FanoutTracePath } from "lib/index"
import { getPcbSvgPixelParity } from "tests/fixtures/get-pcb-svg-pixel-parity"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("saved routes round-trip vias that end on an unbroken plane", async () => {
  const board = (pcbTracePaths?: FanoutTracePath[]) => (
    <board
      width={18}
      height={12}
      layers={4}
      routeRemaining={false}
      schematicDisabled
    >
      <testpoint name="A" footprintVariant="pad" pcbX={-5} />
      <testpoint name="B" footprintVariant="pad" pcbX={5} />
      <copperpour connectsTo="net.GND" layer="inner1" unbroken />
      <net name="GND" routingPhaseIndex={0} />
      <autoroutingphase phaseIndex={0} pcbTracePaths={pcbTracePaths} />
      <trace from="A.1" to="net.GND" />
      <trace from="B.1" to="net.GND" />
      <pcbnotetext
        text="A and B each reach the inner1 GND plane through a via"
        pcbY={5}
        fontSize={0.4}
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
  await expect(replay).toMatchPcbSnapshot(import.meta.path)
})
