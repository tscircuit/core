import { expect, test } from "bun:test"
import type { SimpleRouteJson } from "lib/utils/autorouting/SimpleRouteJson"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("global routing preserves the completed selected bus phase", async () => {
  const { circuit } = getTestFixture()
  const inputs: SimpleRouteJson[] = []
  const outputs: SimpleRouteJson[] = []
  let reserved: SimpleRouteJson["connections"] | undefined
  circuit.on("solver:started", ({ solverName, solverParams }) => {
    if (solverName !== "BusLanesPipelineSolver") return
    reserved = solverParams.pendingRoutingAccess?.[0]?.connections
  })
  circuit.on("autorouting:start", (event) => inputs.push(event.simpleRouteJson))
  circuit.on("autorouting:end", (event) => outputs.push(event.simpleRouteJson))
  circuit.add(
    <board width={16} height={12}>
      <autoroutingphase
        name="DDR"
        phaseIndex={0}
        autorouter={{ preset: "bus_lanes" }}
        connections={["A.pin2"]}
      />
      <resistor name="A" resistance="1k" footprint="0402" pcbX={-4} pcbY={-2} />
      <resistor name="B" resistance="1k" footprint="0402" pcbX={4} pcbY={-2} />
      <resistor name="C" resistance="1k" footprint="0402" pcbX={-4} pcbY={2} />
      <resistor name="D" resistance="1k" footprint="0402" pcbX={4} pcbY={2} />
      <trace name="DDR_DATA" from=".A > .pin2" to=".B > .pin1" />
      <trace name="GPIO" from=".C > .pin2" to=".D > .pin1" />
      <pcbnotetext
        pcbX={0}
        pcbY={-4}
        fontSize={0.32}
        text="Phase 0: bus_lanes routes only A.pin2 to B.pin1 (DDR)."
      />
      <pcbnotetext
        pcbX={0}
        pcbY={-4.65}
        fontSize={0.32}
        text="Phase 1: the global router routes C.pin2 to D.pin1 (GPIO)."
      />
      <pcbnotetext
        pcbX={0}
        pcbY={-5.3}
        fontSize={0.32}
        text="The completed A-B route stays fixed and unchanged."
      />
    </board>,
  )
  await circuit.renderUntilSettled()
  const json = circuit.getCircuitJson()
  const ddrSourceTrace = json
    .filter((e) => e.type === "source_trace")
    .find((e) => e.name === "DDR_DATA")!
  expect(inputs).toHaveLength(2)
  expect(reserved?.map((c) => c.name)).toEqual(
    inputs[1].connections.map((c) => c.name),
  )
  expect(outputs[0].traces).toHaveLength(1)
  expect(inputs[0].connections.map((c) => c.source_trace_id)).toEqual([
    ddrSourceTrace.source_trace_id,
  ])
  expect(
    inputs[1].connections.some(
      (c) => c.source_trace_id === ddrSourceTrace.source_trace_id,
    ),
  ).toBe(false)
  const fixedDdr = outputs[0].traces!.find(
    (trace) => trace.connection_name === inputs[0].connections[0].name,
  )!
  const nextPhaseDdr = inputs[1].traces!.find(
    (trace) => trace.pcb_trace_id === fixedDdr.pcb_trace_id,
  )!
  expect(nextPhaseDdr.isFixed).toBe(true)
  expect(nextPhaseDdr.route).toEqual(fixedDdr.route)
  expect(inputs[1].obstacles).toEqual(inputs[0].obstacles)
  const finalDdr = json
    .filter((e) => e.type === "pcb_trace")
    .find((e) => e.source_trace_id === ddrSourceTrace.source_trace_id)!
  expect(finalDdr.route).toHaveLength(fixedDdr.route.length)
  expect(finalDdr.route).toMatchObject(fixedDdr.route)
  expect(json.filter((e) => e.type === "pcb_trace")).toHaveLength(2)
  expect(json.filter((e) => e.type.includes("error"))).toEqual([])
  expect(circuit).toMatchPcbSnapshot(import.meta.path)
})
