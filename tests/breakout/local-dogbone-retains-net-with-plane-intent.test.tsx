import { expect, test } from "bun:test"
import type { SimpleRouteJson } from "lib/utils/autorouting/SimpleRouteJson"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("later plane intent preserves dogbone electrical identity and net width", async () => {
  const { circuit } = getTestFixture()
  let earlyInput: SimpleRouteJson | undefined
  circuit.on("autorouting:start", (event) => {
    if (event.phaseName === "EARLY_DOGBONE") earlyInput = event.simpleRouteJson
  })
  circuit.add(
    <board
      width={12}
      height={8}
      layers={4}
      routeRemaining={false}
      minTraceWidth={0.08}
      minViaPadDiameter={0.35}
      minViaHoleDiameter={0.15}
      minTraceToPadEdgeClearance={0.1}
      minViaEdgeToPadEdgeClearance={0.1}
    >
      <chip
        name="U1"
        pcbX={-2}
        pcbY={0}
        footprint={
          <footprint>
            <smtpad
              portHints={["1"]}
              shape="circle"
              radius={0.175}
              pcbX={0}
              pcbY={0}
            />
            <smtpad
              portHints={["2"]}
              shape="circle"
              radius={0.175}
              pcbX={0.8}
              pcbY={0}
            />
            <smtpad
              portHints={["3"]}
              shape="circle"
              radius={0.175}
              pcbX={0}
              pcbY={0.8}
            />
            <smtpad
              portHints={["4"]}
              shape="circle"
              radius={0.175}
              pcbX={0.8}
              pcbY={0.8}
            />
          </footprint>
        }
      />
      <capacitor
        name="C1"
        capacitance="100nF"
        footprint="0805"
        pcbX={3}
        pcbY={0}
      />
      <net
        name="GND"
        isGroundNet
        nominalTraceWidth={0.25}
        routingPhaseIndex={null}
        connectsTo={[".U1 > .pin1", ".U1 > .pin2", ".C1 > .pin1"]}
      />
      <autoroutingphase
        name="EARLY_DOGBONE"
        phaseIndex={0}
        autorouter="dogbone"
        connections={[".U1 > .pin1", ".U1 > .pin2"]}
        fanoutPourNetMap={{}}
        fanoutRoutingLayers={["inner1", "inner2"]}
      />
      <autoroutingphase
        name="LATE_PLANE"
        phaseIndex={1}
        autorouter="fanout"
        fanoutPourNetMap={{ inner1: "GND" }}
        fanoutRoutingLayers={["inner1", "inner2"]}
      />
      <trace
        name="CAP_PLANE"
        from=".C1 > .pin1"
        to="net.GND"
        thickness={0.25}
        routingPhaseIndex={1}
      />
      <copperpour layer="inner1" connectsTo="net.GND" />
      <pcbnotetext
        pcbY={2.5}
        fontSize={0.4}
        text="Early GND dogbones retain their net and width"
      />
    </board>,
  )
  await circuit.renderUntilSettled()
  const groundId = circuit.db.source_net.getWhere({
    name: "GND",
  })!.source_net_id
  expect(
    earlyInput!.connections.map((connection) => connection.netConnectionName),
  ).toEqual([groundId, groundId])
  expect(
    earlyInput!.connections.map((connection) => connection.nominalTraceWidth),
  ).toEqual([0.25, 0.25])
  expect(circuit.db.pcb_autorouting_error.list()).toEqual([])
  expect(circuit.db.pcb_trace_error.list()).toEqual([])
  await expect(circuit).toMatchPcbSnapshot(import.meta.path)
})
