import { expect, test } from "bun:test"
import { fp } from "@tscircuit/footprinter"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

/**
 * U1 has no ports until its footprint is loaded, so the netlabel cannot know
 * at first that its pin is already on the net.
 */
test("a bus finds its labeled pin when the footprint loads asynchronously", async () => {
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
    <board width="20mm" height="10mm" routingDisabled>
      <schematictext
        text="U1 gets its pins from a footprint that loads asynchronously"
        schX={-1.5}
        schY={1.5}
        fontSize={0.12}
      />
      <chip
        name="U1"
        footprint="test:soic8"
        connections={{ pin1: "net.DP", pin2: "net.DM" }}
      />
      <netlabel net="DP" connectsTo="U1.pin1" schX={-2} schY={0.8} />
      <bus name="PAIR" connections={["U1.pin1", "U1.pin2"]} />
    </board>,
  )

  await circuit.renderUntilSettled()

  expect(
    circuit.db.source_trace
      .list()
      .map((sourceTrace) => sourceTrace.display_name),
  ).toMatchInlineSnapshot(`
    [
      ".U1 > .pin1 to net.DP",
      ".U1 > .pin2 to net.DM",
    ]
  `)
  expect(circuit).toMatchSchematicSnapshot(import.meta.path)
})
