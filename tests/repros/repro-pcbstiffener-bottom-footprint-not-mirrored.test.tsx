import { expect, test } from "bun:test"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

// A connector footprint on a flex board carries its own stiffener, on the
// face opposite the connector. When the connector is placed on the bottom
// side, the stiffener has to mirror with the pads and move to the top face.
// The pcbsoldermaskopening elements use the same local geometry, and they
// already mirror correctly, so they are the reference.
test("pcbstiffener inside a bottom-side footprint mirrors with the footprint", async () => {
  const { circuit } = getTestFixture()
  circuit.add(
    <board width="30mm" height="20mm" material="flex" thickness={0.15}>
      <chip
        name="J1"
        layer="bottom"
        pcbX={4}
        pcbY={2}
        pcbRotation={30}
        footprint={
          <footprint>
            <smtpad
              portHints={["pin1"]}
              shape="rect"
              width={0.5}
              height={1}
              pcbX={2}
              pcbY={1}
            />
            <pcbstiffener
              name="rect"
              shape="rect"
              pcbX={2}
              pcbY={1}
              width={3}
              height={1}
              layer="bottom"
              material="fr4"
              thickness="0.2mm"
            />
            <pcbsoldermaskopening
              shape="rect"
              pcbX={2}
              pcbY={1}
              width={3}
              height={1}
              layer="top"
            />
            <pcbstiffener
              name="polygon"
              shape="polygon"
              outline={[
                { x: 1, y: 0 },
                { x: 3, y: 0 },
                { x: 1, y: 2 },
              ]}
              layer="bottom"
              material="fr4"
              thickness="0.2mm"
            />
            <pcbsoldermaskopening
              shape="polygon"
              points={[
                { x: 1, y: 0 },
                { x: 3, y: 0 },
                { x: 1, y: 2 },
              ]}
              layer="top"
            />
          </footprint>
        }
      />
    </board>,
  )
  await circuit.renderUntilSettled()

  const pad = circuit.db.pcb_smtpad.list()[0]!
  const [rectOpening, polygonOpening] = circuit.db.pcb_soldermask_opening.list()
  const rect = circuit.db.pcb_stiffener.list().find((s) => s.name === "rect")!
  const polygon = circuit.db.pcb_stiffener
    .list()
    .find((s) => s.name === "polygon")!
  if (rect.shape !== "rect") throw new Error("Expected rectangular stiffener")
  if (polygon.shape !== "polygon") throw new Error("Expected polygon stiffener")
  if (pad.shape !== "rotated_rect" && pad.shape !== "rect")
    throw new Error("Expected rectangular pad")
  if (rectOpening!.shape !== "rotated_rect")
    throw new Error("Expected rotated rectangular opening")
  if (polygonOpening!.shape !== "polygon")
    throw new Error("Expected polygon opening")

  // The footprint was authored for the top side, so the stiffener drawn on
  // its bottom face ends up on the top face once the part is flipped.
  expect(rect.layer).toBe("top")
  expect(polygon.layer).toBe("top")

  // The board is centered at the origin, so board-relative stiffener
  // coordinates and world coordinates are the same here.
  expect(rect.center.x).toBeCloseTo(pad.x)
  expect(rect.center.y).toBeCloseTo(pad.y)
  expect(rect.rotation).toBeCloseTo(rectOpening!.ccw_rotation)

  expect(polygon.outline).toHaveLength(3)
  polygon.outline.forEach((point, i) => {
    expect(point.x).toBeCloseTo(polygonOpening!.points[i]!.x)
    expect(point.y).toBeCloseTo(polygonOpening!.points[i]!.y)
  })
})
