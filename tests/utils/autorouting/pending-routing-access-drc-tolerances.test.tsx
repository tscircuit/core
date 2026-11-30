import { expect, test } from "bun:test"
import type { SimpleRouteJson } from "lib/utils/autorouting/SimpleRouteJson"
import { createBasicAutorouter } from "tests/fixtures/createBasicAutorouter"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("future intent carries the later phase's own DRC tolerances", async () => {
  const { circuit } = getTestFixture()
  const requests: SimpleRouteJson[] = []
  const algorithmFn = createBasicAutorouter(async (input) => {
    requests.push(structuredClone(input))
    return input.connections.map((connection) => ({
      type: "pcb_trace" as const,
      pcb_trace_id: `${connection.name}_routed`,
      connection_name: connection.name,
      route: connection.pointsToConnect.map((point) => ({
        route_type: "wire" as const,
        x: point.x,
        y: point.y,
        layer: point.layer,
        width: connection.width ?? 0.15,
      })),
    }))
  })
  circuit.add(
    <board
      width={20}
      height={12}
      minTraceWidth={0.15}
      autorouter={{ algorithmFn }}
    >
      <resistor name="L0" resistance="1k" footprint="0402" pcbX={-6} pcbY={3} />
      <resistor name="R0" resistance="1k" footprint="0402" pcbX={6} pcbY={3} />
      <resistor
        name="L1"
        resistance="1k"
        footprint="0402"
        pcbX={-6}
        pcbY={-3}
      />
      <resistor name="R1" resistance="1k" footprint="0402" pcbX={6} pcbY={-3} />
      <trace from="L0.1" to="R0.1" routingPhaseIndex={0} />
      <trace from="L1.1" to="R1.1" routingPhaseIndex={1} />
      <autoroutingphase phaseIndex={0} />
      <autoroutingphase
        phaseIndex={1}
        minTraceWidth={0.4}
        minTraceToPadEdgeClearance={0.3}
      />
    </board>,
  )
  await circuit.renderUntilSettled()

  expect(circuit.db.pcb_autorouting_error.list()).toEqual([])
  const [first, second] = requests
  const future = first!.pendingRoutingAccess![0]!
  expect(future.drcTolerances).toMatchObject({
    minTraceWidth: 0.4,
    minTraceToPadEdgeClearance: 0.3,
  })
  expect(future.connections[0]!.width).toBe(0.4)
  expect(future.connections).toEqual(second!.connections)
  await expect(circuit).toMatchPcbSnapshot(import.meta.path)
})
