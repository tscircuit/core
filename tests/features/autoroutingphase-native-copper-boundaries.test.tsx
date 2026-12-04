import { expect, test } from "bun:test"
import type { SimpleRouteJson } from "lib/utils/autorouting/SimpleRouteJson"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("ordinary phases preserve completed native copper and explicit rerouting remains available", async (): Promise<void> => {
  const { circuit } = getTestFixture()
  const inputs: SimpleRouteJson[] = []
  circuit.on("autorouting:start", (event) => {
    inputs.push(structuredClone(event.simpleRouteJson))
  })
  circuit.add(
    <board width={12} height={10} layers={2} autorouter={{ local: true }}>
      <pcbnotetext
        pcbY={4}
        fontSize={0.5}
        text="Completed phases stay fixed; explicit reroute remains available"
      />
      <testpoint name="A" pcbX={-4} pcbY={2} padDiameter={0.5} />
      <testpoint name="B" pcbX={4} pcbY={2} padDiameter={0.5} />
      <testpoint name="C" pcbX={-4} pcbY={-2} padDiameter={0.5} />
      <testpoint name="D" pcbX={4} pcbY={-2} padDiameter={0.5} />
      <trace name="EARLY" from="A.pin1" to="B.pin1" routingPhaseIndex={0} />
      <trace name="LATE" from="C.pin1" to="D.pin1" routingPhaseIndex={1} />
      <autoroutingphase name="EARLY" phaseIndex={0} autorouter="tscircuit" />
      <autoroutingphase name="LATE" phaseIndex={1} autorouter="tscircuit" />
      <autoroutingphase
        name="EXPLICIT_REROUTE"
        phaseIndex={2}
        autorouter="tscircuit"
        reroute
        connection="A.pin1"
      />
    </board>,
  )
  await circuit.renderUntilSettled()
  expect(circuit.db.pcb_autorouting_error.list()).toEqual([])
  expect(inputs).toHaveLength(3)
  const earlyConnectionName = inputs[0]!.connections[0]!.name
  const earlyCopper = inputs[1]!.traces!.filter(
    (trace) => trace.connection_name === earlyConnectionName,
  )
  expect(earlyCopper.length).toBeGreaterThan(0)
  expect(earlyCopper.every((trace) => trace.isFixed === true)).toBe(true)
  expect(
    inputs[2]!.connections.some(
      (connection) => connection.name === earlyConnectionName,
    ),
  ).toBe(true)
  expect(
    inputs[2]!.traces!.some(
      (trace) => trace.connection_name === earlyConnectionName,
    ),
  ).toBe(false)
  await expect(circuit).toMatchPcbSnapshot(import.meta.path)
})
