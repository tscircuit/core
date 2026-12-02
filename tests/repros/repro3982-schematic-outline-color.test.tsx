import { beforeAll, expect, test } from "bun:test"
import { convertCircuitJsonToSchematicSvg } from "circuit-to-svg"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

const { circuit } = getTestFixture({ platform: { pcbDisabled: true } })

beforeAll(async () => {
  circuit.add(
    <board width="20mm" height="10mm">
      <schematictext text="Default outlines and port stems" schY={2.5} />
      <chip
        name="U1"
        symbol={
          <symbol>
            <schematicrect width={6} height={3} />
            <schematicline x1={-2} y1={-0.8} x2={2} y2={-0.8} />
            <schematiccircle center={{ x: -1, y: 0.4 }} radius={0.45} />
            <schematicarc
              center={{ x: 1, y: 0.2 }}
              radius={0.5}
              startAngleDegrees={0}
              endAngleDegrees={180}
            />
            <schematicline x1={-2} y1={-0.4} x2={2} y2={-0.4} color="#0066cc" />
            <port
              name="pin1"
              schX={-3.8}
              schY={0}
              direction="left"
              schStemLength={0.8}
            />
            <port
              name="pin2"
              schX={3.8}
              schY={0}
              direction="right"
              schStemLength={0.8}
            />
          </symbol>
        }
      />
    </board>,
  )
  await circuit.renderUntilSettled()

  // Snapshot/rendering errors must fail normally, outside test.failing.
  await expect(circuit).toMatchSchematicSnapshot(import.meta.path, {
    grid: false,
  })
})

test.failing("default schematic outlines use SVG 1.1-compatible colors", () => {
  expect(circuit.db.schematic_rect.list()).toMatchObject([
    { color: "rgb(132, 0, 0)" },
  ])
  expect(circuit.db.schematic_circle.list()).toMatchObject([
    { color: "rgb(132, 0, 0)" },
  ])
  expect(circuit.db.schematic_arc.list()).toMatchObject([
    { color: "rgb(132, 0, 0)" },
  ])
  expect(circuit.db.schematic_line.list().map((line) => line.color)).toEqual([
    "rgb(132, 0, 0)",
    "rgb(132, 0, 0)",
    "rgb(132, 0, 0)",
    "#0066cc",
  ])

  const svg = convertCircuitJsonToSchematicSvg(circuit.getCircuitJson())
  expect(svg).not.toContain("rgba(132, 0, 0)")
  expect(svg).toContain('stroke="rgb(132, 0, 0)"')
})
