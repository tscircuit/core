import { expect, test } from "bun:test"
import type { DogboneFanoutSolverInput } from "@tscircuit/dogbone-solver"
import type { SolverEndedEvent, SolverStartedEvent } from "lib/events"
import { SOLVERS } from "lib/solvers"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

const qfnConnections: Record<string, string> = {
  ...Object.fromEntries(
    Array.from({ length: 56 }, (_, index) => [
      `pin${index + 1}`,
      `net.GPIO_${index + 1}`,
    ]),
  ),
  pin1: "net.GND",
  pin5: "R1.pin1",
  pin20: "Y1.pin1",
  pin21: "Y1.pin3",
  pin57: "net.GND",
}

test("dogbone fanout escapes all 57 pads of a 0.4mm-pitch QFN alongside a 4-pin crystal and 0402 passive", async () => {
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
      width={26}
      height={24}
      layers={4}
      routeRemaining={true}
      minTraceWidth={0.1}
      minTraceToPadEdgeClearance={0.1}
      minPadEdgeToPadEdgeClearance={0.1}
      minViaEdgeToPadEdgeClearance={0.1}
      minViaPadDiameter={0.5}
      minViaHoleDiameter={0.25}
    >
      <fanout
        autorouter="dogbone"
        fanoutRoutingLayers={["bottom", "inner1", "inner2"]}
      >
        <chip
          name="U1"
          pcbX={-1}
          pcbY={0}
          footprint="qfn56_w8_h8_p0.4mm_pw0.2mm_pl0.8mm_thermalpad3.2x3.2mm"
          connections={qfnConnections}
        />
        <chip
          name="Y1"
          pcbX={7.8}
          pcbY={-1.2}
          connections={{
            pin2: "net.GND",
            pin4: "net.GND",
          }}
          footprint={
            <footprint>
              <smtpad
                portHints={["1"]}
                shape="rect"
                width={0.8}
                height={0.7}
                pcbX={-0.8}
                pcbY={-0.6}
              />
              <smtpad
                portHints={["2"]}
                shape="rect"
                width={0.8}
                height={0.7}
                pcbX={0.8}
                pcbY={-0.6}
              />
              <smtpad
                portHints={["3"]}
                shape="rect"
                width={0.8}
                height={0.7}
                pcbX={0.8}
                pcbY={0.6}
              />
              <smtpad
                portHints={["4"]}
                shape="rect"
                width={0.8}
                height={0.7}
                pcbX={-0.8}
                pcbY={0.6}
              />
            </footprint>
          }
        />
        <capacitor
          name="C1"
          capacitance="18pF"
          footprint="0402"
          pcbX={7.8}
          pcbY={1.8}
          connections={{
            pin1: "Y1.pin1",
            pin2: "net.GND",
          }}
        />
      </fanout>
      <resistor
        name="R1"
        resistance="1k"
        footprint="0402"
        pcbX={-9.5}
        pcbY={1.2}
        connections={{
          pin2: "net.GND",
        }}
      />
      <pcbnotetext
        pcbY={10.2}
        fontSize={0.45}
        text="QFN-56+EP (0.4mm pitch, 57 pads) + Y1 crystal + C1 dogbone fanout"
      />
    </board>,
  )

  await circuit.renderUntilSettled()

  expect(
    circuit
      .getCircuitJson()
      .filter((element) => element.type.endsWith("_error")),
  ).toEqual([])

  expect(started).toHaveLength(1)
  expect(ended).toHaveLength(1)
  expect(ended[0]).toMatchObject({ solved: true, failed: false, error: null })

  const args: [DogboneFanoutSolverInput] = JSON.parse(
    JSON.stringify(started[0]!.solverConstructorArgs),
  )
  const replay = new SOLVERS.DogboneFanoutSolver(...args)
  replay.solve()
  expect(replay.solved).toBe(true)
  expect(replay.failed).toBe(false)
  expect(replay.iterations).toBe(ended[0]!.iterations)
  // 57 QFN pads (56 perimeter + 1 thermal pad) + 4 crystal pads + 2 cap pads = 63 local dogbones
  expect(replay.getOutput()).toHaveLength(63)
  expect(circuit.db.pcb_via.list().length).toBeGreaterThanOrEqual(63)

  await expect(circuit).toMatchPcbSnapshot(import.meta.path)
}, 30_000)
