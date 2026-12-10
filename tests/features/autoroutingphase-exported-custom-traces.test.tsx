import { expect, test } from "bun:test"
import type { AutoroutingEndEvent, AutoroutingStartEvent } from "lib/events"
import { TscircuitAutorouter } from "lib/utils/autorouting/CapacityMeshAutorouter"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("only completed phases freeze their traces, even when both export paths", async () => {
  const { circuit } = getTestFixture()
  const starts: AutoroutingStartEvent[] = []
  const ends: AutoroutingEndEvent[] = []
  circuit.on("autorouting:start", (event) => starts.push(event))
  circuit.on("autorouting:end", (event) => ends.push(event))
  circuit.add(
    <board width={16} height={12} schematicDisabled>
      <autoroutingphase
        phaseIndex={0}
        algorithmFn={async (input) => new TscircuitAutorouter(input)}
      />
      <testpoint name="T1" pcbX={-5} pcbY={2} padDiameter={0.7} />
      <testpoint name="T2" pcbX={5} pcbY={2} padDiameter={0.7} />
      <testpoint name="T3" pcbX={-5} pcbY={-2} padDiameter={0.7} />
      <testpoint name="T4" pcbX={5} pcbY={-2} padDiameter={0.7} />
      <testpoint name="T5" pcbX={-5} pcbY={0} padDiameter={0.7} />
      <testpoint name="T6" pcbX={5} pcbY={0} padDiameter={0.7} />
      <trace from="T1.pin1" to="T2.pin1" routingPhaseIndex={0} />
      <trace from="T3.pin1" to="T4.pin1" routingPhaseIndex={1} />
      <trace from="T5.pin1" to="T6.pin1" routingPhaseIndex={2} />
    </board>,
  )
  await circuit.renderUntilSettled()

  expect(circuit.db.pcb_autorouting_error.list()).toEqual([])
  expect(ends[0].pcbTracePaths).toHaveLength(1)
  expect(ends[1].pcbTracePaths).toHaveLength(1)
  const [custom] = starts[1].simpleRouteJson.traces!
  expect(custom.isFixed).not.toBe(true)
  const carried = starts[2].simpleRouteJson.traces!
  expect(carried).toHaveLength(2)
  expect(carried).toContainEqual(custom)
  const completed = carried.find((t) => t.pcb_trace_id !== custom.pcb_trace_id)
  expect(completed?.isFixed).toBe(true)
})
