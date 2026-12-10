import { expect, test } from "bun:test"
import { TscircuitAutorouter } from "lib/utils/autorouting/CapacityMeshAutorouter"
import { createAutoroutingPhaseIoStack } from "tests/fixtures/create-autorouting-phase-io-stack"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("fanout protects only completed traces until an explicit reroute", async () => {
  const { circuit } = getTestFixture()
  const stages = createAutoroutingPhaseIoStack(circuit)
  const pathCounts: number[] = []
  circuit.on("autorouting:end", (e) =>
    pathCounts.push(e.pcbTracePaths?.length ?? 0),
  )
  circuit.add(
    <board width={24} height={16} schematicDisabled>
      <chip name="U1" footprint="soic8" pcbX={-6} />
      <chip name="U2" footprint="soic8" pcbX={6} />
      <autoroutingphase
        phaseIndex={0}
        algorithmFn={async (input) => new TscircuitAutorouter(input)}
      />
      <autoroutingphase phaseIndex={2} autorouter="fanout" />
      <autoroutingphase phaseIndex={3} reroute autorouter="simplify" />
      <trace from="U1.pin8" to="U2.pin1" routingPhaseIndex={0} />
      <trace from="U1.pin7" to="U2.pin2" routingPhaseIndex={1} />
      <trace from="U1.pin6" to="U2.pin3" routingPhaseIndex={2} />
    </board>,
  )
  await circuit.renderUntilSettled()
  expect(circuit.db.pcb_autorouting_error.list()).toEqual([])
  expect(pathCounts.slice(0, 2)).toEqual([1, 1])
  const [, , fanout, followUp, reroute] = stages
  const [custom, completed] = fanout.startSimpleRouteJson!.traces!
  expect(custom.isFixed).not.toBe(true)
  expect(completed.isFixed).toBe(true)
  expect(followUp.startSimpleRouteJson!.traces).toContainEqual(completed)
  const editable = reroute.startSimpleRouteJson!.traces!.find(
    (t) => t.pcb_trace_id === completed.pcb_trace_id,
  )
  expect(editable!.isFixed).not.toBe(true)
})
