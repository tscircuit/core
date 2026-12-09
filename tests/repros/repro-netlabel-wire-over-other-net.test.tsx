import { expect, test } from "bun:test"
import type { Port } from "lib/components/primitive-components/Port"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("repro: wire to a placed netlabel runs over another net's wire and through a part", async () => {
  const { circuit } = getTestFixture({ platform: { pcbDisabled: true } })

  // Y1.pin4 (GND) sits directly above Y1.pin1 (signal) on the crystal's left
  // side. C1 hangs below, wired to Y1.pin1, with the GND label under it.
  circuit.add(
    <board>
      <schematictext
        text="Y1.pin4 (top left, GND) wire to the GND label:"
        schX={0}
        schY={1.25}
        fontSize={0.12}
      />
      <schematictext
        text="drawn over the Y1.pin1 - C1.pin1 wire, through C1"
        schX={0}
        schY={1.05}
        fontSize={0.12}
      />
      <crystal
        name="Y1"
        frequency="12MHz"
        loadCapacitance="12pF"
        pinVariant="four_pin"
        schX={0}
        schY={0}
      />
      <capacitor
        name="C1"
        capacitance="12pF"
        schX={-0.85}
        schY={-1.2}
        schRotation={-90}
      />
      <trace from="Y1.pin1" to="C1.pin1" />
      <netlabel
        net="GND"
        connectsTo={["Y1.pin4", "C1.pin2"]}
        schX={-0.85}
        schY={-2}
      />
    </board>,
  )

  await circuit.renderUntilSettled()

  const crystalGroundPort = circuit.selectOne(".Y1 > .pin4") as Port
  const crystalGroundSourceTrace = circuit.db.source_trace
    .list()
    .find((sourceTrace) =>
      sourceTrace.connected_source_port_ids.includes(
        crystalGroundPort.source_port_id!,
      ),
    )!
  const crystalGroundWire = circuit.db.schematic_trace.getWhere({
    source_trace_id: crystalGroundSourceTrace.source_trace_id,
  })!

  // The wire leaves Y1.pin4 to the left and then drops straight to the label
  // along x = -0.85. On that line the Y1.pin1 - C1.pin1 wire runs from
  // y = -0.2 to y = -0.9, and C1 sits between y = -0.9 and y = -1.5.
  const verticalEdge = crystalGroundWire.edges[1]!
  expect(crystalGroundWire.edges).toHaveLength(2)
  expect(verticalEdge.from.x).toBeCloseTo(-0.85)
  expect(verticalEdge.from.y).toBeCloseTo(0.2)
  expect(verticalEdge.to.x).toBeCloseTo(-0.85)
  expect(verticalEdge.to.y).toBeCloseTo(-2)

  expect(circuit).toMatchSchematicSnapshot(import.meta.path)
})
