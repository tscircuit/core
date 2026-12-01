import { expect, test } from "bun:test"
import { getSvgFromGraphicsObject } from "graphics-debug"
import { getObstaclesFromCircuitJson } from "lib/utils/obstacles/getObstaclesFromCircuitJson"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("routing obstacles cover the end of an OrangeCrab U9 polygon pad", () => {
  const { circuit } = getTestFixture()
  // U9 pad 14 is 0.8475 mm tall. Only the final row touches its flat end.
  const padOutline = [
    { x: -0.145, y: 0.117 },
    { x: -0.028, y: 0 },
    { x: 0.028, y: 0 },
    { x: 0.145, y: 0.117 },
    { x: 0.145, y: 0.8475 },
    { x: -0.145, y: 0.8475 },
  ]
  circuit.add(
    <board width={2} height={3} routingDisabled schematicDisabled>
      <smtpad shape="polygon" points={padOutline} portHints={[]} />
    </board>,
  )
  circuit.render()
  const obstacles = getObstaclesFromCircuitJson(circuit.getCircuitJson())
  const topOfObstacles = Math.max(
    ...obstacles.map(({ center, height }) => center.y + height / 2),
  )
  expect(topOfObstacles).toBeCloseTo(
    Math.max(...padOutline.map(({ y }) => y)),
    6,
  )
  expect(
    getSvgFromGraphicsObject({
      rects: obstacles.map((obstacle) => ({ ...obstacle, fill: "#93c5fd" })),
      lines: [
        {
          points: [...padOutline, padOutline[0]!],
          strokeColor: "#173453",
          strokeWidth: 0.006,
        },
      ],
    }),
  ).toMatchSvgSnapshot(import.meta.path)
})
