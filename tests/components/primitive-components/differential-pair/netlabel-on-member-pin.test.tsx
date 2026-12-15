import { expect, test } from "bun:test"
import { getSimpleRouteJsonFromCircuitJson } from "lib/utils/autorouting/getSimpleRouteJsonFromCircuitJson"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("a differential pair finds its pins when netlabels name the same pins and nets", async () => {
  const { circuit } = getTestFixture()

  circuit.add(
    <board width="20mm" height="10mm" routingDisabled>
      <chip
        name="U1"
        footprint="soic8"
        pcbX={-5}
        schX={-2}
        connections={{ pin1: "net.DP", pin2: "net.DM" }}
      />
      <chip
        name="U2"
        footprint="soic8"
        pcbX={5}
        schX={2}
        connections={{ pin1: "net.DP", pin2: "net.DM" }}
      />
      <netlabel net="DP" connectsTo="U1.pin1" schX={-3.8} schY={0.7} />
      <netlabel net="DM" connectsTo="U1.pin2" schX={-3.8} schY={-0.7} />
      <differentialpair
        name="USB"
        positiveConnection="U1.pin1"
        negativeConnection="U1.pin2"
      />
      <schematictext
        text="USB pair: U1.pin1 (DP) and U1.pin2 (DM), both also labeled"
        schX={0}
        schY={1.5}
        fontSize={0.12}
      />
    </board>,
  )

  await circuit.renderUntilSettled()

  const { simpleRouteJson } = getSimpleRouteJsonFromCircuitJson({
    db: circuit.db,
    subcircuitComponent: circuit.firstChild!,
  })
  expect(simpleRouteJson.differentialPairs).toMatchInlineSnapshot(`
    [
      {
        "connectionNames": [
          "source_net_0",
          "source_net_1",
        ],
        "lengthTolerance": 0.1,
      },
    ]
  `)
  expect(circuit).toMatchSchematicSnapshot(import.meta.path)
})
