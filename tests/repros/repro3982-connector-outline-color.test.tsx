import { beforeAll, expect, test } from "bun:test"
import { convertCircuitJsonToSchematicSvg } from "circuit-to-svg"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

const { circuit } = getTestFixture({
  platform: { pcbDisabled: true, partsEngineDisabled: true },
})

beforeAll(async () => {
  circuit.add(
    <board width="20mm" height="20mm">
      <connector name="USB1" standard="usb_c" pinCount={16} />
      <schematictext text="USB-C outlines" schY={0.5} fontSize={0.1} />
    </board>,
  )
  await circuit.renderUntilSettled()

  await expect(circuit).toMatchSchematicSnapshot(import.meta.path, {
    grid: false,
  })
})

test.failing("connector inner outlines use SVG 1.1-compatible colors", () => {
  expect(
    circuit.db.schematic_circle.list().map((circle) => circle.color),
  ).toEqual(["rgb(132, 0, 0)", "rgb(132, 0, 0)"])
  const svg = convertCircuitJsonToSchematicSvg(circuit.getCircuitJson())
  expect(svg).not.toContain("rgba(132, 0, 0)")
})
