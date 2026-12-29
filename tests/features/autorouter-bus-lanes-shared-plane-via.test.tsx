import { expect, test } from "bun:test"
import { getTestFixture } from "tests/fixtures/get-test-fixture"
import { LengthTestTerminal } from "tests/fixtures/length-test-terminal"

test("shared plane routing uses one via per leg for a pair on opposite faces", async () => {
  const { circuit } = getTestFixture()
  const outline = [
    { x: -10, y: -6 },
    { x: 10, y: -6 },
    { x: 10, y: 6 },
    { x: -10, y: 6 },
  ]
  const endpoints = [
    { layer: "top", x: -6 },
    { layer: "bottom", x: 6 },
  ] as const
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
      isViaInPadAllowed
      routeRemaining={false}
      minTraceWidth={0.1}
      minTraceToPadEdgeClearance={0.1}
      minViaEdgeToPadEdgeClearance={0.1}
      minViaPadDiameter={0.4}
      minViaHoleDiameter={0.2}
    >
      {endpoints.map(({ layer, x }) => (
        <chip
          key={layer}
          name={layer}
          pcbX={x}
          layer={layer}
          pinLabels={{ pin1: "P", pin2: "N" }}
          footprint={
            <footprint>
              <smtpad
                shape="rect"
                width={0.8}
                height={0.8}
                pcbX={0}
                pcbY={0.6}
                portHints={["pin1"]}
              />
              <smtpad
                shape="rect"
                width={0.8}
                height={0.8}
                pcbX={0}
                pcbY={-0.6}
                portHints={["pin2"]}
              />
            </footprint>
          }
        />
      ))}
      <LengthTestTerminal name="GP" x={0} y={3} />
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
      <trace name="DP" from=".top > .P" to=".bottom > .P" />
      <trace name="DN" from=".top > .N" to=".bottom > .N" />
      <bus
        name="DATA"
        pcbAllowedLayers={["top", "bottom"]}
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
  expect(
    circuit.getCircuitJson().filter((e) => e.type.endsWith("_error")),
  ).toEqual([])
  const vias = circuit.db.pcb_via.list()
  expect(vias).toHaveLength(3)
  expect(vias).toContainEqual(expect.objectContaining({ x: 0, y: 3 }))
  const signals = vias.filter((via) => via.y !== 3)
  expect(signals.map((via) => Math.abs(via.x))).toEqual([6, 6])
  expect(signals.map((via) => via.y).sort((a, b) => a - b)).toEqual([-0.6, 0.6])
  await expect(circuit).toMatchPcbSnapshot(import.meta.path)
})
