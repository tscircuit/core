import { expect, test } from "bun:test"
import {
  getCourtyardRectPackingView,
  getCourtyardRotationReproDiagnostics,
} from "tests/fixtures/get-courtyard-rotation-repro-diagnostics"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

// The repro records current packing bounds; the stacked fix clears its diagnostic.
test("repro: rotated courtyard rectangles expose packing bounds", async () => {
  const { circuit } = getTestFixture()

  circuit.add(
    <board width="40mm" height="20mm">
      <resistor
        name="R1"
        resistance="1k"
        footprint="0402"
        pcbX={-14}
        pcbY={0}
        pcbRotation={90}
      />
      <capacitor
        name="C1"
        capacitance="1uF"
        footprint="0603"
        pcbX={-10}
        pcbY={0}
        pcbRotation={270}
      />
      <chip
        name="F1"
        pcbX={-2}
        pcbY={0}
        pcbRotation={90}
        footprint={
          <footprint>
            <smtpad
              portHints={["pin1"]}
              pcbX={-3.3875}
              pcbY={0}
              width={2.425}
              height={5.45}
              shape="rect"
            />
            <smtpad
              portHints={["pin2"]}
              pcbX={3.3875}
              pcbY={0}
              width={2.425}
              height={5.45}
              shape="rect"
            />
            <courtyardrect width={9.2} height={6.2} />
          </footprint>
        }
      />
      <chip
        name="J1"
        pcbX={11}
        pcbY={0}
        pcbRotation={270}
        footprint={
          <footprint>
            <smtpad
              portHints={["pin1"]}
              pcbX={-4}
              pcbY={2}
              width={1.5}
              height={3}
              shape="rect"
            />
            <smtpad
              portHints={["pin2"]}
              pcbX={6}
              pcbY={2}
              width={1.5}
              height={3}
              shape="rect"
            />
            <smtpad
              portHints={["pin3"]}
              pcbX={1}
              pcbY={-2.5}
              width={9}
              height={2}
              shape="rect"
            />
            <courtyardrect pcbX={1} pcbY={0} width={13.2} height={10.2} />
          </footprint>
        }
      />
      <chip
        name="U1"
        pcbX={-12}
        pcbY={-6}
        pcbRotation={90}
        footprint={
          <footprint>
            <smtpad
              portHints={["pin1"]}
              pcbX={-2}
              pcbY={0}
              width={1}
              height={2}
              shape="rect"
            />
            <smtpad
              portHints={["pin2"]}
              pcbX={2}
              pcbY={0}
              width={1}
              height={2}
              shape="rect"
            />
            <courtyardoutline
              outline={[
                { x: -3, y: -1.5 },
                { x: 3, y: -1.5 },
                { x: 3, y: 1.5 },
                { x: -3, y: 1.5 },
              ]}
            />
          </footprint>
        }
      />
    </board>,
  )

  await circuit.renderUntilSettled()

  const circuitJson = circuit.getCircuitJson()
  const diagnostics = getCourtyardRotationReproDiagnostics(circuitJson)
  expect(diagnostics.rectangleNames).toEqual(["C1", "F1", "J1", "R1"])
  expect(diagnostics.rectanglePadCounts).toEqual([2, 2, 2, 3])
  expect(diagnostics.outlineCount).toBe(1)
  expect(diagnostics.outlinePadCornersOutside).toEqual([])
  expect(getCourtyardRectPackingView(circuitJson)).toMatchPcbSnapshot(
    import.meta.path,
    {
      showCourtyards: true,
    },
  )
  expect(diagnostics.padsOutsideCourtyardRect).toMatchInlineSnapshot(`
    {
      "C1": {
        "courtyard": {
          "ccw_rotation": 270,
          "center": {
            "x": -10,
            "y": 0,
          },
          "height": 1.46,
          "width": 2.96,
        },
        "padCornersOutside": 4,
      },
      "F1": {
        "courtyard": {
          "ccw_rotation": 90,
          "center": {
            "x": -2,
            "y": 0,
          },
          "height": 6.2,
          "width": 9.2,
        },
        "padCornersOutside": 4,
      },
      "J1": {
        "courtyard": {
          "ccw_rotation": 270,
          "center": {
            "x": 11,
            "y": -1,
          },
          "height": 10.2,
          "width": 13.2,
        },
        "padCornersOutside": 4,
      },
      "R1": {
        "courtyard": {
          "ccw_rotation": 90,
          "center": {
            "x": -14,
            "y": 0,
          },
          "height": 0.94,
          "width": 1.86,
        },
        "padCornersOutside": 4,
      },
    }
  `)
})
