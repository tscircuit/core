import { expect, test } from "bun:test"
import { getTestFixture } from "tests/fixtures/get-test-fixture"
import { LengthTestTerminal } from "tests/fixtures/length-test-terminal"

test("a shared ground plane leaves an unobstructed matched pair on the surface", async () => {
  const { circuit } = getTestFixture()
  const outline = [
    { x: -10, y: -6 },
    { x: 10, y: -6 },
    { x: 10, y: 6 },
    { x: -10, y: 6 },
  ]
  const plannedPhases: string[] = []
  circuit.on("autorouting:start", ({ solverName, phaseName }) => {
    if (solverName === "NegotiatedRoutingSolver" && phaseName) {
      plannedPhases.push(phaseName)
    }
  })
  circuit.add(
    <board
      width={20}
      height={12}
      outline={outline}
      layers={4}
      schematicDisabled
      autorouter={{ local: true, serverCacheEnabled: false }}
      routeRemaining={false}
      minTraceWidth={0.1}
      minTraceToPadEdgeClearance={0.1}
      minViaEdgeToPadEdgeClearance={0.1}
      minViaPadDiameter={0.4}
      minViaHoleDiameter={0.2}
    >
      <LengthTestTerminal name="GP" x={0} y={3} />
      <LengthTestTerminal name="TXP" x={-6} y={1} />
      <LengthTestTerminal name="TXN" x={-6} y={-1} />
      <LengthTestTerminal name="RXP" x={6} y={1} />
      <LengthTestTerminal name="RXN" x={6} y={-1} />
      <net name="VSS" isGroundNet />
      <copperpour
        layer="inner1"
        connectsTo="net.VSS"
        outline={outline}
        unbroken
        useThermalReliefs={false}
      />
      <autoroutingphase
        name="VSS_PHASE"
        phaseIndex={0}
        autorouter="fanout"
        fanoutPourNetMap={{ inner1: "VSS" }}
        fanoutRoutingLayers={["inner1"]}
        connections={["VSS_DROP"]}
      />
      <trace
        name="VSS_DROP"
        from=".GP > .pin1"
        to="net.VSS"
        routingPhaseIndex={0}
      />
      <autoroutingphase
        name="PAIR"
        phaseIndex={1}
        autorouter="bus_lanes"
        connections={["DP", "DN"]}
      />
      <trace name="DP" from=".TXP > .pin1" to=".RXP > .pin1" />
      <trace name="DN" from=".TXN > .pin1" to=".RXN > .pin1" />
      <bus
        name="DATA"
        connections={["DP", "DN"]}
        maxLengthSkew={0.25}
        routingPhaseIndex={1}
      />
      <differentialpair
        name="D"
        pcbTraceGap={0.1}
        maxUncoupledLength={7.5}
        positiveConnection="DP"
        negativeConnection="DN"
        maxLengthSkew={0.15}
      />
    </board>,
  )
  await circuit.renderUntilSettled()

  expect(plannedPhases).toEqual(["VSS_PHASE", "PAIR"])
  expect(circuit.db.pcb_trace.list()).toHaveLength(3)
  expect(circuit.db.pcb_via.list()).toHaveLength(1)
  expect(
    circuit.getCircuitJson().filter((e) => e.type.endsWith("_error")),
  ).toEqual([])
  await expect(circuit).toMatchPcbSnapshot(import.meta.path)
})
