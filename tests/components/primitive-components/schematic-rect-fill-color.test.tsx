import { expect, test } from "bun:test"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("SchematicRect preserves fillColor in circuit JSON", async () => {
  const { circuit } = getTestFixture()

  circuit.add(
    <board width="12mm" height="8mm" routingDisabled>
      <chip
        name="U1"
        footprint="dip2"
        pinLabels={{ pin1: ["A"], pin2: ["B"] }}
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

  await circuit.renderUntilSettled()

  const schematicRect = circuit.db.schematic_rect.list()[0]
  const schematicCircle = circuit.db.schematic_circle.list()[0]

  expect(schematicRect).toMatchObject({
    type: "schematic_rect",
    color: "#880000",
    is_filled: true,
    fill_color: "#FFFFFF",
  })
  expect(schematicCircle).toMatchObject({
    type: "schematic_circle",
    color: "#008800",
    is_filled: true,
    fill_color: "#FFFFFF",
  })
})

test("SchematicRect leaves fill_color undefined when fillColor is omitted", async () => {
  const { circuit } = getTestFixture()

  circuit.add(
    <board width="10mm" height="10mm" routingDisabled>
      <chip
        name="U1"
        symbol={
          <symbol>
            <schematicrect schX={0} schY={0} width={4} height={2} isFilled />
          </symbol>
        }
      />
    </board>,
  )

  await circuit.renderUntilSettled()

  const schematicRect = circuit.db.schematic_rect.list()[0]
  expect(schematicRect).toMatchObject({
    type: "schematic_rect",
    is_filled: true,
  })
  expect(schematicRect?.fill_color).toBeUndefined()
})
