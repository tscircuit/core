import { expect, test } from "bun:test"
import type { AutoroutingEndEvent } from "lib/events"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("export omits saved paths that end in vias to an unbroken plane", async () => {
  const { circuit } = getTestFixture()
  const routingEvents: AutoroutingEndEvent[] = []
  circuit.on("autorouting:end", (event) => routingEvents.push(event))

  circuit.add(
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
      <autoroutingphase phaseIndex={0} />
      <trace from="A.1" to="net.GND" />
      <trace from="B.1" to="net.GND" />
      <pcbnotetext
        text="A and B each reach the inner1 GND plane through a via"
        pcbY={5}
        fontSize={0.4}
      />
      <pcbnotetext
        text="Copper routed, no saved paths"
        pcbY={-3}
        fontSize={0.5}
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
  await expect(circuit).toMatchPcbSnapshot(import.meta.path)
})
