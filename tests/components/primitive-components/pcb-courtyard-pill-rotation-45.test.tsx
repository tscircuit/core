import { expect, test } from "bun:test"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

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
            <courtyardpill pcbX={0} pcbY={0} width={8} height={3} radius={5} />
          </footprint>
        }
      />
      <pcbnotetext pcbX={-11} pcbY={-6.5} fontSize={0.75} text="U_TOP 45deg" />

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
              pcbX={-1}
              pcbY={0.5}
              portHints={["pin1"]}
            />
            <smtpad
              shape="rect"
              width={1}
              height={1}
              pcbX={4}
              pcbY={0.5}
              portHints={["pin2"]}
            />
            <courtyardpill
              pcbX={1.5}
              pcbY={0.5}
              width={8}
              height={3}
              radius={1.5}
            />
          </footprint>
        }
      />
      <pcbnotetext
        pcbX={0}
        pcbY={-6.5}
        fontSize={0.75}
        text="U_BOT 45deg offset"
      />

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
      <pcbnotetext
        pcbX={11}
        pcbY={-6.5}
        fontSize={0.75}
        text="G1 group 45deg"
      />
    </board>,
  )

  circuit.render()

  expect(circuit.db.pcb_courtyard_pill.list()).toHaveLength(0)

  const outlines = circuit.db.pcb_courtyard_outline.list()
  expect(outlines).toHaveLength(3)

  const expectedHalfSpan = 2.5 * Math.SQRT1_2 + 1.5

  const topOutline = outlines[0]!
  expect(topOutline.layer).toBe("top")
  expect(topOutline.outline).toHaveLength(34)
  const topXs = topOutline.outline.map((vertex) => vertex.x)
  const topYs = topOutline.outline.map((vertex) => vertex.y)
  expect(Math.min(...topXs)).toBeCloseTo(-11 - expectedHalfSpan, 2)
  expect(Math.max(...topXs)).toBeCloseTo(-11 + expectedHalfSpan, 2)
  expect(Math.min(...topYs)).toBeCloseTo(-expectedHalfSpan, 2)
  expect(Math.max(...topYs)).toBeCloseTo(expectedHalfSpan, 2)

  // Bottom-layer offset (1.5, 0.5) flips X to (-1.5, 0.5), then rotates +45°
  // to (-√2, -√2 / 2); a wrong mirror axis lands in a different quadrant.
  const bottomOutline = outlines[1]!
  const expectedBottomCenterX = -Math.SQRT2
  const expectedBottomCenterY = -Math.SQRT1_2
  expect(bottomOutline.layer).toBe("bottom")
  expect(bottomOutline.outline).toHaveLength(34)
  const bottomXs = bottomOutline.outline.map((vertex) => vertex.x)
  const bottomYs = bottomOutline.outline.map((vertex) => vertex.y)
  expect(Math.min(...bottomXs)).toBeCloseTo(
    expectedBottomCenterX - expectedHalfSpan,
    2,
  )
  expect(Math.max(...bottomXs)).toBeCloseTo(
    expectedBottomCenterX + expectedHalfSpan,
    2,
  )
  expect(Math.min(...bottomYs)).toBeCloseTo(
    expectedBottomCenterY - expectedHalfSpan,
    2,
  )
  expect(Math.max(...bottomYs)).toBeCloseTo(
    expectedBottomCenterY + expectedHalfSpan,
    2,
  )
  const [b0, b1, b2] = bottomOutline.outline
  expect(
    (b1!.x - b0!.x) * (b2!.y - b0!.y) - (b1!.y - b0!.y) * (b2!.x - b0!.x),
  ).toBeGreaterThan(0)

  const groupOutline = outlines[2]!
  expect(groupOutline.layer).toBe("top")
  expect(groupOutline.pcb_group_id).toBeDefined()
  expect(groupOutline.outline).toHaveLength(34)
  const groupXs = groupOutline.outline.map((vertex) => vertex.x)
  const groupYs = groupOutline.outline.map((vertex) => vertex.y)
  expect(Math.min(...groupXs)).toBeCloseTo(11 - expectedHalfSpan, 2)
  expect(Math.max(...groupXs)).toBeCloseTo(11 + expectedHalfSpan, 2)
  expect(Math.min(...groupYs)).toBeCloseTo(-expectedHalfSpan, 2)
  expect(Math.max(...groupYs)).toBeCloseTo(expectedHalfSpan, 2)

  expect(circuit).toMatchPcbSnapshot(import.meta.path, { showCourtyards: true })
})
