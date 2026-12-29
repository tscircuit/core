import { expect, test } from "bun:test"
import type { DogboneFanoutSolverInput } from "@tscircuit/dogbone-solver"
import type { SolverEndedEvent, SolverStartedEvent } from "lib/events"
import { SOLVERS } from "lib/solvers"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("dogbone failure reports readable component, pin, and clearance blockers without raw IDs", async () => {
  const { circuit } = getTestFixture()
  const started: SolverStartedEvent[] = []
  const ended: SolverEndedEvent[] = []
  circuit.on("solver:started", (event) => {
    if (event.solverName === "DogboneFanoutSolver") started.push(event)
  })
  circuit.on("solver:ended", (event) => {
    if (event.solverName === "DogboneFanoutSolver") ended.push(event)
  })

  circuit.add(
    <board
      width={8}
      height={6.8}
      layers={4}
      routeRemaining={false}
      minTraceWidth={0.15}
      minViaPadDiameter={3.2}
      minViaHoleDiameter={0.4}
      minBoardEdgeClearance={0.2}
    >
      <fanout autorouter="dogbone" fanoutRoutingLayers={["bottom"]}>
        <chip
          name="U1"
          pcbX={0}
          pcbY={0}
          footprint="soic8"
          connections={{
            pin1: "net.A",
            pin2: "net.B",
            pin3: "net.C",
            pin4: "net.D",
          }}
        />
      </fanout>
      <pcbnotetext
        pcbY={1.5}
        fontSize={0.3}
        text="Actionable dogbone error diagnostic"
      />
    </board>,
  )

  await circuit.renderUntilSettled()

  const autoroutingErrors = circuit.db.pcb_autorouting_error.list()
  expect(autoroutingErrors).toHaveLength(1)
  const message = autoroutingErrors[0]!.message

  expect(message).toContain(
    "No complete local dogbone assignment within clearance/search limits for U1",
  )
  expect(message).toContain("U1.pin1")
  expect(message).toContain("3.2mm via pad diameter")
  expect(message).toContain("board boundary")
  expect(
    /(?:pcb_|source_|schematic_|cad_|subcircuit_|breakout:|dogbone_)/i.test(
      message,
    ),
  ).toBe(false)

  expect(ended).toHaveLength(1)
  expect(ended[0]!.error).toBe(message)

  const args: [DogboneFanoutSolverInput] = JSON.parse(
    JSON.stringify(started[0]!.solverConstructorArgs),
  )
  const replay = new SOLVERS.DogboneFanoutSolver(...args)
  replay.solve()
  expect(replay.failed).toBe(true)
  expect(replay.error).toBe(message)
})
