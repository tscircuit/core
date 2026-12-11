import { expect, test } from "bun:test"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("pinheader accepts numeric record labels for named connections", () => {
  const { circuit } = getTestFixture()
  circuit.add(
    <board width="16mm" height="8mm" routingDisabled>
      <pinheader
        name="J1"
        pinCount={2}
        footprint="pinrow2"
        pinLabels={{ 1: "VCC", 2: "GND" }}
        connections={{ VCC: "net.VCC", GND: "net.GND" }}
      />
    </board>,
  )

  circuit.render()

  expect(circuit.db.source_port.list().map((port) => port.name)).toEqual([
    "VCC",
    "GND",
  ])
  expect(circuit.db.source_trace.list()).toHaveLength(2)
  expect(circuit).toMatchSchematicSnapshot(import.meta.path)
})
