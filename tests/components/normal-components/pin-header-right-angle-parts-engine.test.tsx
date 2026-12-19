import { expect, test } from "bun:test"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("PinHeader propagates rightAngle to source_simple_pin_header, implied footprint, and partsEngine", async () => {
  const findPartCalls: Array<{
    sourceComponent: Record<string, unknown>
    footprinterString?: string
  }> = []

  const { circuit } = getTestFixture({
    platform: {
      partsEngine: {
        findPart: async (params: {
          sourceComponent: Record<string, unknown>
          footprinterString?: string
        }) => {
          findPartCalls.push(params)
          return {}
        },
      },
    },
  })

  circuit.add(
    <board width="30mm" height="20mm" routingDisabled>
      <pinheader
        name="J_RA"
        pinCount={4}
        pitch="2.54mm"
        gender="male"
        rightAngle
        pcbX={-6}
        pcbY={0}
      />
      <pinheader
        name="J_STRAIGHT"
        pinCount={4}
        pitch="2.54mm"
        gender="male"
        rightAngle={false}
        pcbX={6}
        pcbY={0}
      />
    </board>,
  )

  await circuit.renderUntilSettled()

  const sourceComponents = circuit.db.source_component.list() as Array<
    Record<string, unknown>
  >
  const scRightAngle = sourceComponents.find((c) => c.name === "J_RA")
  const scStraight = sourceComponents.find((c) => c.name === "J_STRAIGHT")

  expect(scRightAngle).toBeDefined()
  expect(scRightAngle?.is_right_angle).toBe(true)

  expect(scStraight).toBeDefined()
  expect(scStraight?.is_right_angle).toBe(false)

  const raCall = findPartCalls.find((c) => c.sourceComponent?.name === "J_RA")
  const straightCall = findPartCalls.find(
    (c) => c.sourceComponent?.name === "J_STRAIGHT",
  )

  expect(raCall).toBeDefined()
  expect(raCall?.sourceComponent?.is_right_angle).toBe(true)
  expect(raCall?.footprinterString).toContain("_rightangle")

  expect(straightCall).toBeDefined()
  expect(straightCall?.sourceComponent?.is_right_angle).toBe(false)
  expect(straightCall?.footprinterString).not.toContain("_rightangle")

  // Right-angle pinheader should not receive straight "from_above" insertion direction
  const pcbRightAngle = circuit.db.pcb_component.getWhere({
    source_component_id: scRightAngle?.source_component_id as string,
  })
  const pcbStraight = circuit.db.pcb_component.getWhere({
    source_component_id: scStraight?.source_component_id as string,
  })
  expect(pcbRightAngle?.insertion_direction).toBeUndefined()
  expect(pcbStraight?.insertion_direction).toBe("from_above")
})
