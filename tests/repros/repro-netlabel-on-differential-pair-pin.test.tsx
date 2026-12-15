import { expect, test } from "bun:test"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

/**
 * U1.pin5 is already on net.DP through its `connections`. The netlabel names
 * the same pin and the same net, so it should not change the routing.
 */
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

  // BUG: without the netlabel the board has 2 traces
  expect(circuit.db.pcb_trace.list()).toHaveLength(0)
  expect(circuit).toMatchPcbSnapshot(import.meta.path)
})
