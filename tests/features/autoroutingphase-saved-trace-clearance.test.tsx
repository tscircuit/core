import { expect, test } from "bun:test"
import type { SimpleRouteJson } from "lib/utils/autorouting/SimpleRouteJson"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("saved phase copper retains the original trace's clearance in the next phase", async () => {
  const { circuit } = getTestFixture()
  const inputs: SimpleRouteJson[] = []
  circuit.on("autorouting:start", (event) => {
    inputs.push(event.simpleRouteJson)
  })
  circuit.add(
    <board width={16} height={10} layers={1} autorouter="beta-pipeline9">
      <testpoint name="HV1" pcbX={-2} pcbY={1} padDiameter={0.4} />
      <testpoint name="HV2" pcbX={2} pcbY={1} padDiameter={0.4} />
      <testpoint name="A" pcbX={-5} pcbY={-1} padDiameter={0.4} />
      <testpoint name="B" pcbX={5} pcbY={-1} padDiameter={0.4} />
      <autoroutingphase
        phaseIndex={0}
        connection="HV1.pin1"
        pcbTracePaths={[
          {
            connection: "HV1.pin1",
            route: [
              { route_type: "wire", x: -2, y: 1, width: 0.2, layer: "top" },
              { route_type: "wire", x: 2, y: 1, width: 0.2, layer: "top" },
            ],
          },
        ]}
      />
      <trace
        name="HV"
        from="HV1.pin1"
        to="HV2.pin1"
        minTraceClearance="0.7mm"
      />
      <trace name="signal" from="A.pin1" to="B.pin1" />
    </board>,
  )
  await circuit.renderUntilSettled()
  expect(circuit.db.pcb_autorouting_error.list()).toEqual([])
  const next = inputs.at(-1)!
  expect(next.traces).toHaveLength(1)
  expect(next.traces![0]!.isFixed).toBe(true)
  expect(next.traces![0]!.minTraceClearance).toBe(0.7)
  expect(next.connections[0]!).not.toHaveProperty("minTraceClearance")
})
