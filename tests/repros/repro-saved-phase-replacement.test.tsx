import { beforeAll, expect, test } from "bun:test"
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
        text="PCB rebuilt from available phase paths"
        pcbY={6}
        fontSize={0.4}
      />
    </board>
  )
}

const { circuit } = getTestFixture()
const { circuit: replay } = getTestFixture()
const paths: (FanoutTracePath[] | undefined)[] = []

beforeAll(async () => {
  circuit.on("autorouting:end", (phase) => {
    paths[phase._actualRoutingPhaseOrderIndex!] = phase.pcbTracePaths
    for (const update of phase.updatedPhasePaths ?? []) {
      paths[update._actualRoutingPhaseOrderIndex!] = update.pcbTracePaths
    }
  })
  circuit.add(board())
  await circuit.renderUntilSettled()

  replay.add(board(paths[0], paths[1]))
  await replay.renderUntilSettled()
  expect(replay.db.pcb_autorouting_error.list()).toEqual([])
  await expect(replay).toMatchPcbSnapshot(import.meta.path)
})

test("replaying saved phases preserves the routed copper", () => {
  expect(replay.db.pcb_trace.list()[0]!.route).toEqual(
    circuit.db.pcb_trace.list()[0]!.route,
  )
  expect(replay.db.pcb_via.list().map(({ x, y }) => [x, y])).toEqual(
    circuit.db.pcb_via.list().map(({ x, y }) => [x, y]),
  )
  expect(paths[0]).toHaveLength(1)
  expect(paths[1]).toHaveLength(1)
})
