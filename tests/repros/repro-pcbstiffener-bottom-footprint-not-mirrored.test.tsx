import { expect, test } from "bun:test"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

// A connector footprint on a flex board carries its own stiffener, on the
// face opposite the connector. When the connector is placed on the bottom
// side, the stiffener has to mirror with the pads and move to the top face.
// The pcbsoldermaskopening elements use the same local geometry, and they
// already mirror correctly, so they are the reference.
//
// This test records the incorrect result on purpose: the stiffeners keep the
// layer they were drawn on and sit where they would be if J1 were on the top
// side.
test("repro: pcbstiffener inside a bottom-side footprint is not mirrored", async () => {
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

  // Expected "top": the stiffeners keep the face they were drawn on.
  expect(rect.layer).toBe("bottom")
  expect(polygon.layer).toBe("bottom")

  // The pad is mirrored to (1.768, 1.866). The rect stiffener drawn at the
  // same local point is at (5.232, 3.866), which is where the pad would be
  // if J1 were on the top side.
  expect(pad.x).toBeCloseTo(1.768)
  expect(pad.y).toBeCloseTo(1.866)
  expect(rect.center.x).toBeCloseTo(5.232)
  expect(rect.center.y).toBeCloseTo(3.866)

  // The polygon is not mirrored either. Its first point should match the
  // first point of the soldermask opening, (3.134, 1.5).
  expect(polygonOpening!.points[0]!.x).toBeCloseTo(3.134)
  expect(polygonOpening!.points[0]!.y).toBeCloseTo(1.5)
  expect(polygon.outline[0]!.x).toBeCloseTo(4.866)
  expect(polygon.outline[0]!.y).toBeCloseTo(2.5)
})
