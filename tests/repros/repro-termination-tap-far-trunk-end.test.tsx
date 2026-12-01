import { expect, test } from "bun:test"
import { differentialPairPathPads } from "tests/fixtures/differential-pair-path-pads"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("repro: a termination resistor is routed to the far end of its routed clock pair", async () => {
  const { circuit } = getTestFixture()

  circuit.add(
    <board
      width={24}
      height={14}
      autorouter="auto_local"
      schematicDisabled
      minTraceWidth={0.15}
      minTraceToPadEdgeClearance={0.1}
    >
      <chip
        name="DRIVER"
        footprint={differentialPairPathPads("pin8", "pin7")}
        pcbX={-8}
      />
      <chip name="RECEIVER" footprint={differentialPairPathPads()} pcbX={6} />
      <resistor
        name="RTERM"
        resistance={100}
        footprint="0402"
        pcbX={6}
        pcbY={3}
        pcbRotation={90}
      />
      <trace
        name="CLK_P_TRUNK"
        routingPhaseIndex={0}
        path={[".DRIVER > .pin8", ".RECEIVER > .pin1", "net.CLK_P"]}
      />
      <trace
        name="CLK_N_TRUNK"
        routingPhaseIndex={0}
        path={[".DRIVER > .pin7", ".RECEIVER > .pin2", "net.CLK_N"]}
      />
      <trace from=".RTERM > .pin1" to="net.CLK_P" />
      <trace from=".RTERM > .pin2" to="net.CLK_N" />
      <differentialpair
        name="CLK"
        positiveConnection="CLK_P_TRUNK"
        negativeConnection="CLK_N_TRUNK"
        pcbTraceGap={0.85}
      />
      <autoroutingphase
        name="CLOCK_PAIR"
        phaseIndex={0}
        autorouter="auto_local"
      />
      <pcbnotetext
        pcbY={-3}
        fontSize={0.5}
        text="The clock pair is routed first: DRIVER to RECEIVER."
      />
      <pcbnotetext
        pcbY={-4}
        fontSize={0.5}
        text="RTERM terminates the pair 3 mm from RECEIVER and should join it there."
      />
    </board>,
  )
  await circuit.renderUntilSettled()

  await expect(circuit).toMatchPcbSnapshot(import.meta.path)
})
