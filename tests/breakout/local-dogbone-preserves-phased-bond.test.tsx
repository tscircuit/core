import { expect, test } from "bun:test"
import type { SimpleRouteJson } from "lib/utils/autorouting/SimpleRouteJson"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("a pad dogbone preserves an explicitly phased two-terminal bond", async () => {
  const { circuit } = getTestFixture()
  const inputs: SimpleRouteJson[] = []
  circuit.on("autorouting:start", (event) => {
    inputs.push(structuredClone(event.simpleRouteJson))
  })
  circuit.add(
    <board
      routeRemaining={false}
      width={16}
      height={12}
      minTraceWidth={0.1}
      minViaPadDiameter={0.3}
      minViaHoleDiameter={0.15}
    >
      <chip
        name="U1"
        pcbX={-3}
        footprint={
          <footprint>
            <smtpad
              portHints={["1"]}
              shape="circle"
              radius={0.2}
              pcbX={0}
              pcbY={0}
            />
            <smtpad
              portHints={["2"]}
              shape="circle"
              radius={0.2}
              pcbX={0.8}
              pcbY={0}
            />
            <smtpad
              portHints={["3"]}
              shape="circle"
              radius={0.2}
              pcbX={0}
              pcbY={0.8}
            />
            <smtpad
              portHints={["4"]}
              shape="circle"
              radius={0.2}
              pcbX={0.8}
              pcbY={0.8}
            />
          </footprint>
        }
      />
      <resistor
        name="R1"
        footprint="0402"
        resistance="1k"
        layer="bottom"
        pcbX={4}
      />
      <net
        name="SIGNAL"
        connectsTo={[".U1 > .pin1", ".R1 > .pin1"]}
        routingPhaseIndex={null}
      />
      <trace
        name="BOND"
        from=".U1 > .pin1"
        to=".R1 > .pin1"
        thickness={0.1}
        routingPhaseIndex={1}
      />
      <autoroutingphase
        name="ESCAPE"
        phaseIndex={0}
        autorouter="dogbone"
        connections={[".U1 > .pin1"]}
        fanoutRoutingLayers={["bottom"]}
      />
      <autoroutingphase name="CONNECT" phaseIndex={1} autorouter="auto_local" />
      <pcbnotetext
        pcbY={4}
        text="Selected pad escape, then the BOND trace"
        fontSize={0.4}
      />
    </board>,
  )
  await circuit.renderUntilSettled()
  expect(
    circuit
      .getCircuitJson()
      .filter((element) => element.type.endsWith("_error")),
  ).toEqual([])
  expect(inputs).toHaveLength(2)
  const escaped = inputs[0]!
  expect(escaped.connections).toHaveLength(1)
  expect(escaped.connections[0]!.pointsToConnect).toHaveLength(1)
  const downstream = inputs[1]!
  expect(downstream.connections).toHaveLength(1)
  expect(downstream.connections[0]!.pointsToConnect).toHaveLength(2)
  expect(downstream.connections[0]!.name).toBe(
    circuit.db.source_trace.list().find((trace) => trace.name === "BOND")!
      .source_trace_id,
  )
  const via = circuit.db.pcb_via.list()[0]!
  expect(via).toBeDefined()
  expect(
    downstream.connections[0]!.pointsToConnect.some(
      (point) =>
        point.layer === "bottom" &&
        Math.hypot(point.x - via.x, point.y - via.y) < 1e-6,
    ),
  ).toBe(true)
  expect(downstream.traces?.every((trace) => trace.isFixed)).toBe(true)
  expect(
    downstream.traces?.some(
      (trace) =>
        trace.connection_name ===
        circuit.db.source_net.list().find((net) => net.name === "SIGNAL")!
          .source_net_id,
    ),
  ).toBe(true)
  const remote = downstream.connections[0]!.pointsToConnect.find(
    (point) => point.pcb_port_id,
  )!
  const pad = circuit.db.pcb_port.get(remote.pcb_port_id!)!
  expect(
    circuit.db.pcb_trace
      .list()
      .some(
        (trace) =>
          trace.route.some(
            (point) =>
              point.route_type === "wire" &&
              point.layer === "bottom" &&
              Math.hypot(point.x - via.x, point.y - via.y) < 1e-6,
          ) &&
          trace.route.some(
            (point) =>
              point.route_type === "wire" &&
              pad.layers.includes(point.layer) &&
              Math.hypot(point.x - pad.x, point.y - pad.y) < 1e-6,
          ),
      ),
  ).toBe(true)
  await expect(circuit).toMatchPcbSnapshot(import.meta.path)
})
