import { expect, test } from "bun:test"
import { getTestFixture } from "../fixtures/get-test-fixture"
import type { SimpleRouteJson } from "lib/utils/autorouting/SimpleRouteJson"

test("a bus phase preserves access and width rules for its later routing phase", async () => {
  const { circuit } = getTestFixture()
  const requests: SimpleRouteJson[] = []
  circuit.on("autorouting:start", (event) =>
    requests.push(event.simpleRouteJson),
  )
  circuit.add(
    <board width={24} height={16} autorouter="bus_lanes" routeRemaining={false}>
      <resistor name="R1" resistance="1k" footprint="1206" pcbX={-8} pcbY={2} />
      <resistor name="R2" resistance="1k" footprint="1206" pcbX={8} pcbY={2} />
      <resistor
        name="R3"
        resistance="1k"
        footprint="1206"
        pcbX={-8}
        pcbY={-2}
      />
      <resistor name="R4" resistance="1k" footprint="1206" pcbX={8} pcbY={-2} />
      <trace
        name="FIRST_TRACE"
        from=".R1 > .pin2"
        to=".R2 > .pin1"
        thickness={0.115}
      />
      <trace
        name="LATER_TRACE"
        from=".R3 > .pin2"
        to=".R4 > .pin1"
        thickness={0.106}
      />
      <bus
        name="FIRST_BUS"
        connections={["FIRST_TRACE"]}
        routingPhaseIndex={0}
        pcbAllowedLayers={["top"]}
        pcbTraceWidth={0.115}
      />
      <bus
        name="LATER_BUS"
        connections={["LATER_TRACE"]}
        routingPhaseIndex={1}
        pcbAllowedLayers={["top"]}
        pcbTraceWidth={0.106}
      />
      <autoroutingphase
        name="FIRST_PHASE"
        phaseIndex={0}
        autorouter="bus_lanes"
        connections={["FIRST_TRACE"]}
        minTraceWidth={0.115}
      />
      <autoroutingphase
        name="LATER_PHASE"
        phaseIndex={1}
        autorouter="bus_lanes"
        connections={["LATER_TRACE"]}
        minTraceWidth={0.106}
      />
      <pcbnotetext
        text="Phase 0 reserves Phase 1 access"
        pcbY={5.5}
        fontSize={0.8}
      />
      <pcbnotetext
        text="Later trace keeps its 0.106 mm rule"
        pcbY={-5.5}
        fontSize={0.7}
      />
    </board>,
  )
  await circuit.renderUntilSettled()
  expect(requests).toHaveLength(2)
  expect(requests[0].pendingRoutingAccess?.[0]?.connections).toEqual(
    requests[1].connections,
  )
  expect(requests[0].pendingRoutingAccess?.[0]?.buses).toEqual(
    requests[1].buses,
  )
  expect(
    requests[0].pendingRoutingAccess?.[0]?.drcTolerances?.minTraceWidth,
  ).toBe(0.106)
  expect(
    circuit.getCircuitJson().filter((e) => e.type === "pcb_trace"),
  ).toHaveLength(2)
  await expect(circuit).toMatchPcbSnapshot(import.meta.path, {
    showDebugObjects: false,
  })
})
