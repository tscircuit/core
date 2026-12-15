import { expect, test } from "bun:test"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("a netlabel on a connected bus pin keeps the copper traces", async () => {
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
      <bus name="PAIR" connections={["U1.pin5", "U1.pin6"]} />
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
