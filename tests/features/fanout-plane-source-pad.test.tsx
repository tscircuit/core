import { expect, test } from "bun:test"
import type { FanoutSolverOptions } from "@tscircuit/fanout-solver"
import type { SimpleRouteJson } from "lib/utils/autorouting/SimpleRouteJson"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("plane escapes use their own pad rather than another pad on the same net", async () => {
  const { circuit } = getTestFixture()
  let laterInput: SimpleRouteJson | undefined
  circuit.on("autorouting:start", (event) => {
    if (event.phaseName === "SIGNAL") laterInput = event.simpleRouteJson
  })
  let busDirections: FanoutSolverOptions["busDirections"]
  circuit.on("solver:started", (event) => {
    if (event.solverName === "FanoutSolver") {
      busDirections = (event.solverConstructorArgs[1] as FanoutSolverOptions)
        .busDirections
    }
  })
  circuit.add(
    <board width={12} height={8} layers={4}>
      <chip
        name="U1"
        pcbX={-3}
        footprint={
          <footprint>
            <smtpad
              portHints={["pin1"]}
              pcbX={-0.8}
              shape="circle"
              radius={0.25}
            />
            <smtpad
              portHints={["pin2"]}
              pcbX={0.8}
              pcbY={0.8}
              shape="circle"
              radius={0.25}
            />
            <smtpad
              portHints={["pin3"]}
              pcbY={-0.8}
              shape="circle"
              radius={0.25}
            />
          </footprint>
        }
      />
      <chip
        name="U2"
        pcbX={3}
        footprint={
          <footprint>
            <smtpad
              portHints={["pin1"]}
              pcbY={-0.8}
              shape="circle"
              radius={0.25}
            />
            <smtpad
              portHints={["pin2"]}
              pcbY={0.8}
              shape="circle"
              radius={0.25}
            />
          </footprint>
        }
      />
      <trace name="GROUND_LEFT" from=".U1 > .pin1" to="net.GND" />
      <trace name="GROUND_DOWN" from=".U2 > .pin1" to="net.GND" />
      <trace name="SIGNAL" from=".U1 > .pin2" to=".U2 > .pin2" />
      <copperpour layer="inner1" connectsTo="net.GND" unbroken />
      <autoroutingphase
        name="GROUND"
        phaseIndex={0}
        connections={["GROUND_LEFT", "GROUND_DOWN"]}
        autorouter="fanout"
        fanoutPourNetMap={{ inner1: "GND" }}
      />
      <autoroutingphase name="SIGNAL" phaseIndex={1} connections={["SIGNAL"]} />
      <pcbnotetext
        pcbY={3}
        fontSize={0.3}
        text="Shared ground net; escape each package from its own pad"
      />
    </board>,
  )
  await circuit.renderUntilSettled()
  expect(busDirections).toEqual({ GROUND_LEFT: "left", GROUND_DOWN: "down" })
  expect(laterInput?.traces).toHaveLength(2)
  expect(laterInput?.traces?.every((trace) => trace.isFixed)).toBeTrue()
  expect(circuit.db.pcb_autorouting_error.list()).toEqual([])
  expect(circuit.db.pcb_via.list()).toHaveLength(2)
  expect(circuit).toMatchPcbSnapshot(import.meta.path)
})
