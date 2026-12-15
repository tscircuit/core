import { expect, test } from "bun:test"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("netlabels keep the copper traces of pins that are connected in different ways", async () => {
  const { circuit } = getTestFixture()

  circuit.add(
    <board width="16mm" height="9mm">
      {/* U1.pin5 is connected by `connections`, pin6 by a <trace />, pin7 by
      <net connectsTo /> and pin8 only by its two netlabels */}
      <chip
        name="U1"
        footprint="soic8"
        pcbX={-4}
        connections={{ pin5: "net.A" }}
      />
      <trace from="U1.pin6" to="net.B" />
      <net name="C" connectsTo="U1.pin7" />
      <netlabel net="A" connectsTo="U1.pin5" />
      <netlabel net="B" connectsTo="U1.pin6" />
      <netlabel net="C" connectsTo="U1.pin7" />
      <netlabel net="D" connectsTo="U1.pin8" />
      <netlabel net="D" connectsTo="U1.pin8" />
      <chip
        name="U2"
        footprint="soic8"
        pcbX={4}
        connections={{
          pin4: "net.A",
          pin3: "net.B",
          pin2: "net.C",
          pin1: "net.D",
        }}
      />
      <differentialpair
        name="AB"
        positiveConnection="U1.pin5"
        negativeConnection="U1.pin6"
      />
      <differentialpair
        name="CD"
        positiveConnection="U1.pin7"
        negativeConnection="U1.pin8"
      />
      <pcbnotetext
        pcbY={-3.6}
        fontSize={0.7}
        text="Expected: 4 traces from U1 to U2"
      />
    </board>,
  )

  await circuit.renderUntilSettled()
  expect(circuit).toMatchPcbSnapshot(import.meta.path)
})
