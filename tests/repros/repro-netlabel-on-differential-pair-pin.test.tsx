import { expect, test } from "bun:test"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("repro: a netlabel on a differential pair pin leaves the board without copper traces", async () => {
  const { circuit } = getTestFixture()

  circuit.add(
    <board width="16mm" height="9mm">
      <chip
        name="U1"
        footprint="soic8"
        pcbX={-4}
        connections={{ pin5: "net.DP", pin6: "net.DM" }}
      />
      <chip
        name="U2"
        footprint="soic8"
        pcbX={4}
        connections={{ pin4: "net.DP", pin3: "net.DM" }}
      />
      {/* Repeats a connection that U1 already has, so it should change nothing */}
      <netlabel net="DP" connectsTo="U1.pin5" />
      <differentialpair
        name="USB"
        positiveConnection="U1.pin5"
        negativeConnection="U1.pin6"
      />
      <pcbnotetext
        pcbY={-3.6}
        fontSize={0.7}
        text="Expected: 2 traces from U1 to U2"
      />
    </board>,
  )

  await circuit.renderUntilSettled()

  // BUG: the <netlabel> on U1.pin5 removes both copper traces. Expected 2.
  expect(circuit.db.pcb_trace.list()).toHaveLength(0)
  expect(circuit).toMatchPcbSnapshot(import.meta.path)
})
