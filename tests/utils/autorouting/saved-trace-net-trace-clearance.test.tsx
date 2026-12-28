import { expect, test } from "bun:test"
import type { Group } from "lib/components/primitive-components/Group/Group"
import { getSavedAutoroutingPhaseTracesFromPaths } from "lib/components/primitive-components/Group/get-saved-autorouting-phase-traces"
import { getExistingSimplifiedPcbTracesForReroute } from "lib/components/primitive-components/Group/region-replacement/get-existing-simplified-pcb-traces-for-reroute"
import { getSimpleRouteJsonFromCircuitJson } from "lib/utils/autorouting/getSimpleRouteJsonFromCircuitJson"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("saved phase traces and reroute seed traces preserve per-net minTraceClearance", async () => {
  const { circuit } = getTestFixture()

  circuit.add(
    <board width="20mm" height="12mm" routingDisabled>
      <net name="HV" minTraceClearance="0.35mm" />
      <resistor name="R1" resistance="1k" footprint="0402" pcbX={-5} pcbY={2} />
      <resistor name="R2" resistance="1k" footprint="0402" pcbX={5} pcbY={2} />
      <trace
        from=".R1 > .pin2"
        to=".R2 > .pin1"
        pcbPath={[
          { x: -3, y: 2 },
          { x: 3, y: 2 },
        ]}
      />
      <trace from=".R1 > .pin2" to="net.HV" />
    </board>,
  )

  await circuit.renderUntilSettled()

  const board = circuit.firstChild as unknown as Group<any>
  const rerouteSeeds = getExistingSimplifiedPcbTracesForReroute(board)
  expect(rerouteSeeds).toHaveLength(1)
  expect(rerouteSeeds[0]?.minTraceClearance).toBeCloseTo(0.35, 6)

  const circuitJsonWithoutPcbTraces = circuit
    .getCircuitJson()
    .filter((element) => element.type !== "pcb_trace")
  const { simpleRouteJson } = getSimpleRouteJsonFromCircuitJson({
    circuitJson: circuitJsonWithoutPcbTraces,
  })
  const conn = simpleRouteJson.connections[0]!
  expect(conn.minTraceClearance).toBeCloseTo(0.35, 6)

  const p0 = conn.pointsToConnect[0]!
  const p1 = conn.pointsToConnect[1]!
  const { traces: savedTraces } = getSavedAutoroutingPhaseTracesFromPaths({
    group: board,
    subcircuit: board,
    paths: [
      {
        connection: ".R1 > .pin2",
        route: [
          {
            route_type: "wire",
            x: p0.x,
            y: p0.y,
            width: 0.15,
            layer: p0.layer as "top",
          },
          {
            route_type: "wire",
            x: p1.x,
            y: p1.y,
            width: 0.15,
            layer: p1.layer as "top",
          },
        ],
      },
    ],
    input: simpleRouteJson,
    isFanout: false,
  })

  expect(savedTraces).toHaveLength(1)
  expect(savedTraces[0]?.minTraceClearance).toBeCloseTo(0.35, 6)
})
