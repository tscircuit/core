import { expect, test } from "bun:test"
import type { PartsEngine } from "@tscircuit/props"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

// tscircuit/core#5808
test("pinheader rightAngle is not sent to the parts engine, so right-angle and straight headers send identical requests", async () => {
  const { circuit } = getTestFixture()

  const findPartCalls: Array<{
    sourceComponent: Record<string, any>
    footprinterString?: string
  }> = []

  const partsEngine: PartsEngine = {
    findPart: async (params: any) => {
      findPartCalls.push(params)
      return {}
    },
  }

  circuit.add(
    <board partsEngine={partsEngine} width="30mm" height="20mm">
      <pinheader
        name="J_RA"
        pinCount={4}
        pitch="2.54mm"
        gender="male"
        rightAngle
        pcbX={-6}
      />
      <pinheader
        name="J_STRAIGHT"
        pinCount={4}
        pitch="2.54mm"
        gender="male"
        rightAngle={false}
        pcbX={6}
      />
    </board>,
  )

  await circuit.renderUntilSettled()

  const sourceRightAngle = circuit.db.source_component
    .list()
    .find((c) => c.name === "J_RA") as Record<string, any>
  const sourceStraight = circuit.db.source_component
    .list()
    .find((c) => c.name === "J_STRAIGHT") as Record<string, any>

  // Should be true / false: rightAngle never reaches the source component
  expect(sourceRightAngle.is_right_angle).toBeUndefined()
  expect(sourceStraight.is_right_angle).toBeUndefined()

  const rightAngleCall = findPartCalls.find(
    (c) => c.sourceComponent.name === "J_RA",
  )!
  const straightCall = findPartCalls.find(
    (c) => c.sourceComponent.name === "J_STRAIGHT",
  )!

  // Should be true / false, so the parts engine can filter by orientation
  expect(rightAngleCall.sourceComponent.is_right_angle).toBeUndefined()
  expect(straightCall.sourceComponent.is_right_angle).toBeUndefined()

  // Should differ (e.g. "pinrow4_p2.54_nopinlabels_rightangle" for J_RA); both send the
  // same straight footprint string today
  expect(rightAngleCall.footprinterString).toBe("pinrow4_p2.54_nopinlabels")
  expect(straightCall.footprinterString).toBe("pinrow4_p2.54_nopinlabels")

  // Apart from the name and ids, the two requests are identical
  const strip = ({ name, source_component_id, ...rest }: Record<string, any>) =>
    rest
  expect(strip(rightAngleCall.sourceComponent)).toEqual(
    strip(straightCall.sourceComponent),
  )
})
