import { expect, test } from "bun:test"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("a netlabel on the board does not repeat a trace to a pin inside a subcircuit", async () => {
  const { circuit } = getTestFixture()

  circuit.add(
    <board width="20mm" height="10mm" routingDisabled>
      <schematictext
        text="U1 is inside subcircuit S1. Its traces and the DP label are on the board."
        schX={-0.5}
        schY={1.5}
        fontSize={0.12}
      />
      <subcircuit name="S1">
        <chip name="U1" footprint="soic8" />
      </subcircuit>
      <trace from=".S1 .U1 .pin1" to="net.DP" />
      <trace from=".S1 .U1 .pin2" to="net.DM" />
      <netlabel net="DP" connectsTo=".S1 .U1 .pin1" schX={-2} schY={0.8} />
      <bus name="PAIR" connections={[".S1 .U1 .pin1", ".S1 .U1 .pin2"]} />
    </board>,
  )

  await circuit.renderUntilSettled()

  expect(
    circuit.db.source_trace
      .list()
      .map((sourceTrace) => sourceTrace.display_name),
  ).toMatchInlineSnapshot(`
    [
      ".S1 .U1 .pin1 to net.DP",
      ".S1 .U1 .pin2 to net.DM",
    ]
  `)
  expect(circuit).toMatchSchematicSnapshot(import.meta.path)
})
