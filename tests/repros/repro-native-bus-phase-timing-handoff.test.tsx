import { expect, test } from "bun:test"
import type { SimpleRouteJson } from "lib/utils/autorouting/SimpleRouteJson"
import { getTestFixture } from "tests/fixtures/get-test-fixture"
import { LengthTestTerminal } from "tests/fixtures/length-test-terminal"

test("hand off an earlier length-matched bus to the remaining autorouter", async () => {
  const { circuit } = getTestFixture()
  const requests: SimpleRouteJson[] = []
  circuit.on("autorouting:start", ({ simpleRouteJson }) => {
    requests.push(simpleRouteJson)
  })
  circuit.add(
    <board
      width={18}
      height={12}
      minTraceWidth={0.25}
      routeRemaining
      schematicDisabled
    >
      <LengthTestTerminal name="TX1" x={-5} y={-3} />
      <LengthTestTerminal name="RX1" x={5} y={-3} />
      <LengthTestTerminal name="TX2" x={-6} y={1} />
      <LengthTestTerminal name="RX2" x={4} y={1} />
      <LengthTestTerminal name="EN1" x={-6} y={-1} />
      <LengthTestTerminal name="EN2" x={6} y={-1} />
      <LengthTestTerminal name="A" x={0} y={-4} />
      <LengthTestTerminal name="B" x={0} y={4} />
      <autoroutingphase name="DDR" phaseIndex={0} autorouter="auto_local" />
      <trace name="D0" from="TX1.pin1" to="RX1.pin1" routingPhaseIndex={0} />
      <trace name="D1" from="TX2.pin1" to="RX2.pin1" routingPhaseIndex={0} />
      <trace name="EN" from="EN1.pin1" to="EN2.pin1" routingPhaseIndex={0} />
      <bus
        name="DATA"
        connections={["D0", "D1"]}
        maxLengthSkew={0.1}
        pcbAllowedLayers={["top"]}
        routingPhaseIndex={0}
      />
      <trace from="A.pin1" to="B.pin1" />
    </board>,
  )
  await circuit.renderUntilSettled()

  expect(requests).toHaveLength(2)
  const [timed, remaining] = requests
  const busMembers = timed!.buses![0]!.connectionNames
  expect(busMembers).toHaveLength(2)
  expect(remaining!.traces).toHaveLength(3)
  const fixedConnections = remaining!
    .traces!.filter((trace) => trace.isFixed)
    .map((trace) => trace.connection_name)
  expect(fixedConnections.toSorted()).toEqual(
    timed!.connections.map((connection) => connection.name).toSorted(),
  )
  expect(circuit.db.pcb_trace.list()).toHaveLength(4)
  expect(circuit.db.pcb_bus_length_skew_error.list()).toEqual([])
  await expect(circuit).toMatchPcbSnapshot(import.meta.path)
})
