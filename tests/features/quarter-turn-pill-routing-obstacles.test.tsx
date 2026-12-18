import { expect, test } from "bun:test"
import { getTestFixture } from "tests/fixtures/get-test-fixture"
import { getSimpleRouteJsonFromCircuitJson } from "lib/utils/autorouting/getSimpleRouteJsonFromCircuitJson"

test("quarter-turn pill pads expose world-axis clearance bounds on both sides", () => {
  const { circuit } = getTestFixture()
  circuit.add(
    <board width={12} height={9} routingDisabled>
      <smtpad
        shape="rotated_pill"
        width={0.6}
        height={1.6}
        radius={0.3}
        ccwRotation={0}
        pcbX={-4.5}
        pcbY={1.5}
        portHints={[]}
      />
      <smtpad
        shape="rotated_pill"
        width={0.6}
        height={1.6}
        radius={0.3}
        ccwRotation={90}
        pcbX={-1.5}
        pcbY={1.5}
        portHints={[]}
      />
      <smtpad
        shape="rotated_pill"
        width={0.6}
        height={1.6}
        radius={0.3}
        ccwRotation={180}
        pcbX={1.5}
        pcbY={1.5}
        portHints={[]}
      />
      <smtpad
        shape="rotated_pill"
        width={0.6}
        height={1.6}
        radius={0.3}
        ccwRotation={270}
        pcbX={4.5}
        pcbY={1.5}
        portHints={[]}
      />
      <smtpad
        shape="rotated_pill"
        width={0.6}
        height={1.6}
        radius={0.3}
        ccwRotation={0}
        pcbX={-4.5}
        pcbY={-1.5}
        layer="bottom"
        portHints={[]}
      />
      <smtpad
        shape="rotated_pill"
        width={0.6}
        height={1.6}
        radius={0.3}
        ccwRotation={90}
        pcbX={-1.5}
        pcbY={-1.5}
        layer="bottom"
        portHints={[]}
      />
      <smtpad
        shape="rotated_pill"
        width={0.6}
        height={1.6}
        radius={0.3}
        ccwRotation={180}
        pcbX={1.5}
        pcbY={-1.5}
        layer="bottom"
        portHints={[]}
      />
      <smtpad
        shape="rotated_pill"
        width={0.6}
        height={1.6}
        radius={0.3}
        ccwRotation={270}
        pcbX={4.5}
        pcbY={-1.5}
        layer="bottom"
        portHints={[]}
      />
      <pcbnotetext
        pcbY={3.5}
        fontSize={0.25}
        text="0 / 90 / 180 / 270 degrees: correct clearance bounds on top and bottom"
      />
    </board>,
  )
  circuit.render()
  const { simpleRouteJson } = getSimpleRouteJsonFromCircuitJson({
    circuitJson: circuit.getCircuitJson(),
  })
  const padObstacles = simpleRouteJson.obstacles.filter(
    (obstacle) => obstacle.circuitJsonMetadata?.pcb_smtpad_id,
  )
  expect(padObstacles).toHaveLength(8)
  expect(
    padObstacles.map((obstacle) => [
      obstacle.center.x,
      obstacle.center.y,
      obstacle.width,
      obstacle.height,
      obstacle.layers[0],
      obstacle.ccwRotationDegrees,
    ]),
  ).toEqual([
    [-4.5, 1.5, 0.6, 1.6, "top", undefined],
    [-1.5, 1.5, 1.6, 0.6, "top", undefined],
    [1.5, 1.5, 0.6, 1.6, "top", undefined],
    [4.5, 1.5, 1.6, 0.6, "top", undefined],
    [-4.5, -1.5, 0.6, 1.6, "bottom", undefined],
    [-1.5, -1.5, 1.6, 0.6, "bottom", undefined],
    [1.5, -1.5, 0.6, 1.6, "bottom", undefined],
    [4.5, -1.5, 1.6, 0.6, "bottom", undefined],
  ])
  expect(circuit).toMatchPcbSnapshot(import.meta.path)
})
