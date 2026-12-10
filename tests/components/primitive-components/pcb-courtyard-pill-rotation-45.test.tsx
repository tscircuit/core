import { expect, test } from "bun:test"
import type { Point } from "circuit-json"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

const computeSignedPolygonArea = (vertices: Point[]): number => {
  let twiceSignedArea = 0
  for (let index = 0; index < vertices.length; index++) {
    const current = vertices[index]!
    const next = vertices[(index + 1) % vertices.length]!
    twiceSignedArea += current.x * next.y - next.x * current.y
  }
  return twiceSignedArea / 2
}

test("pcb_courtyard_pill emits rotated pcb_courtyard_outline at 45 degrees on top, bottom, and group", () => {
  const { circuit } = getTestFixture()

  circuit.add(
    <board width="36mm" height="20mm">
      <pcbnotetext
        pcbX={0}
        pcbY={8}
        fontSize={0.9}
        text="45deg CourtyardPill -> pcb_courtyard_outline"
      />
      <chip
        name="U_TOP"
        pcbX={-11}
        pcbY={0}
        pcbRotation={45}
        footprint={
          <footprint>
            <smtpad
              shape="rect"
              width={1}
              height={1}
              pcbX={-2.5}
              pcbY={0}
              portHints={["pin1"]}
            />
            <smtpad
              shape="rect"
              width={1}
              height={1}
              pcbX={2.5}
              pcbY={0}
              portHints={["pin2"]}
            />
            <courtyardpill
              pcbX={0}
              pcbY={0}
              width={8}
              height={3}
              radius={1.5}
            />
          </footprint>
        }
      />
      <pcbnotetext pcbX={-11} pcbY={-6} fontSize={0.75} text="U_TOP 45deg" />

      <chip
        name="U_BOT"
        pcbX={0}
        pcbY={0}
        pcbRotation={45}
        layer="bottom"
        footprint={
          <footprint>
            <smtpad
              shape="rect"
              width={1}
              height={1}
              pcbX={-2.5}
              pcbY={0}
              portHints={["pin1"]}
            />
            <smtpad
              shape="rect"
              width={1}
              height={1}
              pcbX={2.5}
              pcbY={0}
              portHints={["pin2"]}
            />
            <courtyardpill
              pcbX={0}
              pcbY={0}
              width={8}
              height={3}
              radius={1.5}
            />
          </footprint>
        }
      />
      <pcbnotetext pcbX={0} pcbY={-6} fontSize={0.75} text="U_BOT 45deg bot" />

      <group name="G1" pcbX={11} pcbY={0} pcbRotation={45}>
        <chip
          name="U_GRP"
          pcbX={0}
          pcbY={0}
          footprint={
            <footprint>
              <smtpad
                shape="rect"
                width={1}
                height={1}
                pcbX={-2.5}
                pcbY={0}
                portHints={["pin1"]}
              />
              <smtpad
                shape="rect"
                width={1}
                height={1}
                pcbX={2.5}
                pcbY={0}
                portHints={["pin2"]}
              />
              <courtyardpill
                pcbX={0}
                pcbY={0}
                width={8}
                height={3}
                radius={1.5}
              />
            </footprint>
          }
        />
      </group>
      <pcbnotetext pcbX={11} pcbY={-6} fontSize={0.75} text="G1 group 45deg" />
    </board>,
  )

  circuit.render()

  expect(circuit.db.pcb_courtyard_pill.list()).toHaveLength(0)

  const outlines = circuit.db.pcb_courtyard_outline.list()
  expect(outlines).toHaveLength(3)

  // A 45°-rotated 8×3 stadium pill (cap center offset 2.5mm, cap radius 1.5mm)
  // has exact half-extent 2.5 * cos(45°) + 1.5 along both X and Y.
  const expectedHalfSpan = 2.5 * Math.SQRT1_2 + 1.5

  expect(outlines[0]!.layer).toBe("top")
  expect(outlines[1]!.layer).toBe("bottom")
  expect(outlines[2]!.layer).toBe("top")
  expect(outlines[2]!.pcb_group_id).toBeDefined()

  const expectedCentersX = [-11, 0, 11]
  for (let idx = 0; idx < outlines.length; idx++) {
    const outline = outlines[idx]!
    expect(outline.outline).toHaveLength(34)
    expect(computeSignedPolygonArea(outline.outline)).toBeGreaterThan(0)

    const xs = outline.outline.map((vertex) => vertex.x)
    const ys = outline.outline.map((vertex) => vertex.y)
    expect(Math.min(...xs)).toBeCloseTo(
      expectedCentersX[idx]! - expectedHalfSpan,
      2,
    )
    expect(Math.max(...xs)).toBeCloseTo(
      expectedCentersX[idx]! + expectedHalfSpan,
      2,
    )
    expect(Math.min(...ys)).toBeCloseTo(-expectedHalfSpan, 2)
    expect(Math.max(...ys)).toBeCloseTo(expectedHalfSpan, 2)
  }

  expect(circuit).toMatchPcbSnapshot(import.meta.path, { showCourtyards: true })
})
