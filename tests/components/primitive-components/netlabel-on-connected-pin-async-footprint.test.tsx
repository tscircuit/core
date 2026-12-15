import { expect, test } from "bun:test"
import { fp } from "@tscircuit/footprinter"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("a netlabel keeps the copper traces of a chip whose footprint loads asynchronously", async () => {
  const { circuit } = getTestFixture({
    platform: {
      footprintLibraryMap: {
        test: async () => ({
          footprintCircuitJson: fp.string("soic8").circuitJson(),
        }),
      },
    },
  })

  circuit.add(
    <board width="16mm" height="9mm">
      <chip
        name="U1"
        footprint="test:soic8"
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
  expect(circuit).toMatchPcbSnapshot(import.meta.path)
})
