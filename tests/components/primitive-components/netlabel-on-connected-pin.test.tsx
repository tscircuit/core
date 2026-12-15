import { expect, test } from "bun:test"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("a netlabel adds a trace only when its pin is not yet connected to the net", async () => {
  const { circuit } = getTestFixture({ platform: { pcbDisabled: true } })

  circuit.add(
    <board>
      <schematictext
        text="Only pin 4 needs its labels to be on its net. All other pins are on it already."
        schX={0}
        schY={1.8}
        fontSize={0.12}
      />
      {/* The labels come first: their position in the tree does not matter */}
      <netlabel net="A" connectsTo="U1.pin1" schX={-2.6} schY={0.75} />
      <netlabel net="B" connectsTo="U1.pin2" schX={-2.6} schY={0.25} />
      <netlabel net="C" connectsTo="U1.pin3" schX={-2.6} schY={-0.25} />
      <netlabel net="D" connectsTo="U1.pin4" schX={-2.6} schY={-0.75} />
      <netlabel net="D" connectsTo=".U1 > .LABEL" />
      <netlabel net="E" connectsTo="TP1" schX={2.4} schY={0} />
      <chip
        name="U1"
        footprint="soic8"
        schWidth={1.8}
        pinLabels={{
          pin1: "CONNECTIONS",
          pin2: "TRACE",
          pin3: "NET",
          pin4: "LABEL",
        }}
        connections={{ CONNECTIONS: "net.A" }}
      />
      <trace from=".U1 > .TRACE" to="net.B" />
      <net name="C" connectsTo="U1.NET" />
      <testpoint name="TP1" schX={3.2} connections={{ pin1: "net.E" }} />
    </board>,
  )

  await circuit.renderUntilSettled()

  // One trace per pin
  expect(
    circuit.db.source_trace
      .list()
      .map((sourceTrace) => sourceTrace.display_name),
  ).toMatchInlineSnapshot(`
    [
      ".U1 > .LABEL to net.D",
      ".U1 > .CONNECTIONS to net.A",
      ".U1 > .TRACE to net.B",
      "U1.NET to net.C",
      ".TP1 > .pin1 to net.E",
    ]
  `)
  expect(circuit).toMatchSchematicSnapshot(import.meta.path)
})
