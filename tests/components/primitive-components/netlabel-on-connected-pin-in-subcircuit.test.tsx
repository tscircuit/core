import { expect, test } from "bun:test"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("a netlabel keeps the copper traces of a pin inside a subcircuit", async () => {
  const { circuit } = getTestFixture()

  circuit.add(
    <board width="16mm" height="9mm">
      <subcircuit name="S1" pcbX={-4}>
        <chip name="U1" footprint="soic8" />
      </subcircuit>
      <trace from=".S1 .U1 .pin5" to="net.DP" />
      <trace from=".S1 .U1 .pin6" to="net.DM" />
      <chip
        name="U2"
        footprint="soic8"
        pcbX={4}
        connections={{ pin4: "net.DP", pin3: "net.DM" }}
      />
      <netlabel net="DP" connectsTo=".S1 .U1 .pin5" />
      <differentialpair
        name="USB"
        positiveConnection=".S1 .U1 .pin5"
        negativeConnection=".S1 .U1 .pin6"
      />
      <pcbnotetext
        pcbY={-3.6}
        fontSize={0.7}
        text="Expected: 2 traces from U1 to U2"
      />
    </board>,
  )

  await circuit.renderUntilSettled()
  expect(circuit).toMatchPcbSnapshot(import.meta.path)
})
