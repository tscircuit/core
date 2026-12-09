import { beforeAll, expect, test } from "bun:test"
import type { AutoroutingEndEvent } from "lib/events"
import type { FanoutTracePath } from "lib/index"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

function board(vertical?: FanoutTracePath[], horizontal?: FanoutTracePath[]) {
  return (
    <board width={18} height={16} autorouter="auto_local" schematicDisabled>
      <autoroutingphase
        phaseIndex={0}
        name="Vertical"
        pcbTracePaths={vertical}
      />
      <autoroutingphase
        phaseIndex={1}
        name="Horizontal"
        pcbTracePaths={horizontal}
      />
      <resistor name="R1" resistance="1k" footprint="0603" pcbY={3} />
      <resistor name="R2" resistance="1k" footprint="0603" pcbY={-3} />
      <resistor name="R3" resistance="1k" footprint="0603" pcbX={-3} />
      <resistor name="R4" resistance="1k" footprint="0603" pcbX={3} />
      <trace from="R1.1" to="R2.1" routingPhaseIndex={0} />
      <trace from="R3.2" to="R4.1" routingPhaseIndex={1} />
      <pcbnotetext
        text="Phase 1 reroutes the vertical trace from phase 0"
        pcbY={6}
        fontSize={0.4}
      />
    </board>
  )
}

const { circuit } = getTestFixture()
const phases: AutoroutingEndEvent[] = []

beforeAll(async () => {
  circuit.on("autorouting:end", (event) => phases.push(event))
  circuit.add(board())
  await circuit.renderUntilSettled()

  await expect(circuit).toMatchPcbSnapshot(import.meta.path)
})

test("save the horizontal phase when it replaces earlier vertical copper", async () => {
  const { pcbTracePaths, updatedPhasePaths } = phases[1]!
  expect(pcbTracePaths).toHaveLength(1)
  expect(updatedPhasePaths).toMatchObject([{ routingPhaseIndex: 0 }])

  const { circuit: replay } = getTestFixture()
  replay.add(board(updatedPhasePaths![0]!.pcbTracePaths, pcbTracePaths))
  await replay.renderUntilSettled()
  expect(replay.db.pcb_autorouting_error.list()).toEqual([])
  expect(replay.db.pcb_trace.list()[0]!.route).toEqual(
    circuit.db.pcb_trace.list()[0]!.route,
  )
  await expect(replay).toMatchPcbSnapshot(import.meta.path)
})
