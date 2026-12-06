import { expect, test } from "bun:test"
import type { SimpleRouteJson } from "lib/utils/autorouting/SimpleRouteJson"
import { createBasicAutorouter } from "tests/fixtures/createBasicAutorouter"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("a router editing future intent does not move the next phase's endpoints", async () => {
  const { circuit } = getTestFixture()
  const requests: SimpleRouteJson[] = []
  let promisedEndpoints: unknown
  const algorithmFn = createBasicAutorouter(async (input) => {
    requests.push(structuredClone(input))
    const future = input.pendingRoutingAccess?.[0]?.connections[0]
    if (future) {
      promisedEndpoints = structuredClone(future.pointsToConnect)
      // A custom router may adjust endpoints while estimating an escape.
      for (const point of future.pointsToConnect) point.x += 5
    }
    return input.connections.map((connection) => ({
      type: "pcb_trace" as const,
      pcb_trace_id: `${connection.name}_routed`,
      connection_name: connection.name,
      route: connection.pointsToConnect.map((point) => ({
        route_type: "wire" as const,
        x: point.x,
        y: point.y,
        layer: point.layer,
        width: 0.2,
      })),
    }))
  })
  circuit.add(
    <board width={20} height={12} autorouter={{ algorithmFn }}>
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
      <autoroutingphase phaseIndex={1} />
    </board>,
  )
  await circuit.renderUntilSettled()

  expect(circuit.db.pcb_autorouting_error.list()).toEqual([])
  const [first, second] = requests
  expect(first!.pendingRoutingAccess?.[0]?.connections).toHaveLength(1)
  expect(promisedEndpoints).toBeDefined()
  expect(second!.connections).toHaveLength(1)
  expect(second!.connections[0]!.pointsToConnect).toEqual(
    promisedEndpoints as SimpleRouteJson["connections"][number]["pointsToConnect"],
  )
  await expect(circuit).toMatchPcbSnapshot(import.meta.path)
})
