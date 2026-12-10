import { expect, test } from "bun:test"
import type { AutoroutingStartEvent } from "lib/events"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("fanout preserves completed copper without locking it for an explicit reroute", async () => {
  const { circuit } = getTestFixture()
  const starts: AutoroutingStartEvent[] = []
  circuit.on("autorouting:start", (event) =>
    starts.push(structuredClone(event)),
  )
  circuit.add(
    <board width={22} height={20} schematicDisabled>
      <autoroutingphase phaseIndex={1} autorouter="fanout" />
      <autoroutingphase phaseIndex={2} reroute autorouter="simplify" />
      <testpoint name="T1" pcbX={-5} pcbY={7} padDiameter={0.7} />
      <testpoint name="T2" pcbX={5} pcbY={7} padDiameter={0.7} />
      <chip name="U1" footprint="soic8" />
      <resistor name="R1" resistance="1k" footprint="0402" pcbX={6} />
      <trace from="T1.pin1" to="T2.pin1" routingPhaseIndex={0} />
      <trace from="U1.pin8" to="R1.pin1" routingPhaseIndex={1} />
    </board>,
  )
  await circuit.renderUntilSettled()
  expect(circuit.db.pcb_autorouting_error.list()).toEqual([])
  const [, fanout, followUp, reroute] = starts
  const original = fanout.simpleRouteJson.traces![0]
  expect(original.isFixed).toBe(true)
  expect(followUp.simpleRouteJson.traces).toContainEqual(
    expect.objectContaining({
      pcb_trace_id: original.pcb_trace_id,
      isFixed: true,
    }),
  )
  expect(reroute.isReroutePhase).toBe(true)
  const editable = reroute.simpleRouteJson.traces!.find(
    (trace) => trace.pcb_trace_id === original.pcb_trace_id,
  )
  expect(editable).toBeDefined()
  expect(editable!.isFixed).not.toBe(true)
})
