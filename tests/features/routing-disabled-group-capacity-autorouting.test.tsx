import { expect, test } from "bun:test"
import type {
  SimpleRouteJson,
  SimplifiedPcbTrace,
} from "lib/utils/autorouting/SimpleRouteJson"
import { createBasicAutorouter } from "tests/fixtures/createBasicAutorouter"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

const routeConnectionsDirectly = (
  simpleRouteJson: SimpleRouteJson,
): SimplifiedPcbTrace[] =>
  simpleRouteJson.connections.map((connection) => ({
    type: "pcb_trace",
    pcb_trace_id: `${connection.name}_routed`,
    connection_name: connection.source_trace_id ?? connection.name,
    route: connection.pointsToConnect.map((point) => ({
      route_type: "wire",
      x: point.x,
      y: point.y,
      width: connection.nominalTraceWidth ?? 0.15,
      layer: point.layer,
    })),
  }))

test("routingDisabled group connections are excluded from capacity autorouting", async () => {
  const { circuit } = getTestFixture()
  let routedSimpleRouteJson: SimpleRouteJson | undefined

  circuit.add(
    <board
      width="24mm"
      height="12mm"
      autorouter={{
        local: true,
        groupMode: "subcircuit",
        algorithmFn: createBasicAutorouter(async (simpleRouteJson) => {
          routedSimpleRouteJson = simpleRouteJson
          return routeConnectionsDirectly(simpleRouteJson)
        }),
      }}
    >
      <net name="DISABLED_NET" />
      <resistor
        name="R1"
        resistance="1k"
        footprint="0402"
        pcbX={-10}
        pcbY={2}
      />
      <resistor
        name="R2"
        resistance="1k"
        footprint="0402"
        pcbX={-6}
        pcbY={2}
      />
      <trace name="ROUTED_SIGNAL" from=".R1 > .pin1" to=".R2 > .pin1" />
      <group name="NO_ROUTE" routingDisabled>
        <resistor
          name="R3"
          resistance="1k"
          footprint="0402"
          pcbX={-2}
          pcbY={-2}
        />
        <resistor
          name="R4"
          resistance="1k"
          footprint="0402"
          pcbX={2}
          pcbY={-2}
        />
        <resistor
          name="R5"
          resistance="1k"
          footprint="0402"
          pcbX={6}
          pcbY={2}
        />
        <resistor
          name="R6"
          resistance="1k"
          footprint="0402"
          pcbX={10}
          pcbY={2}
        />
        <trace name="DISABLED_SIGNAL" from=".R3 > .pin1" to=".R4 > .pin1" />
        <trace from=".R5 > .pin1" to="net.DISABLED_NET" />
        <trace from=".R6 > .pin1" to="net.DISABLED_NET" />
      </group>
    </board>,
  )

  await circuit.renderUntilSettled()

  expect(routedSimpleRouteJson?.connections).toHaveLength(1)
  const [routedConnection] = routedSimpleRouteJson?.connections ?? []
  expect(routedConnection?.source_trace_id).toBeDefined()
  expect(
    circuit.db.source_trace.get(routedConnection!.source_trace_id!)?.name,
  ).toBe("ROUTED_SIGNAL")
  const pcbTraces = circuit.db.pcb_trace.list()
  expect(pcbTraces).toHaveLength(1)
  expect(pcbTraces[0]?.source_trace_id).toBe(routedConnection?.source_trace_id)
})
