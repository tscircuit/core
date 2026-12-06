import { expect, test } from "bun:test"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("SchematicRect preserves fillColor in circuit JSON", () => {
  const { circuit } = getTestFixture()

  circuit.add(
    <board width="12mm" height="8mm" routingDisabled>
      <chip
        name="U1"
        manufacturerPartNumber="SCHEMATIC_FILL_REPRO"
        pinLabels={{ pin1: ["A"], pin2: ["B"] }}
        footprint="dip2"
        symbol={
          <symbol>
            <schematicrect
              schX={0}
              schY={1.5}
              width={4}
              height={2}
              color="#880000"
              isFilled
              fillColor="#FFFFFF"
            />
            <schematiccircle
              center={{ x: 0, y: -1.5 }}
              radius={1}
              color="#008800"
              isFilled
              fillColor="#FFFFFF"
            />
            <port
              name="pin1"
              pinNumber={1}
              direction="left"
              schX={-3}
              schY={0}
            />
            <port
              name="pin2"
              pinNumber={2}
              direction="right"
              schX={3}
              schY={0}
            />
          </symbol>
        }
      />
    </board>,
  )

  circuit.render()

  const schematicRect = circuit.db.schematic_rect.list()[0]
  const schematicCircle = circuit.db.schematic_circle.list()[0]

  expect(schematicRect).toMatchObject({
    color: "#880000",
    is_filled: true,
    fill_color: "#FFFFFF",
  })
  expect(schematicCircle).toMatchObject({
    color: "#008800",
    is_filled: true,
    fill_color: "#FFFFFF",
  })
})
