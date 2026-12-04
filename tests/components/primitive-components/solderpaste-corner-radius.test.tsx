import { beforeAll, expect, test } from "bun:test"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

const { circuit } = getTestFixture()

beforeAll(async () => {
  circuit.add(
    <board width={14} height={7} routingDisabled schematicDisabled>
      <solderpaste
        shape="rect"
        width={2}
        height={1.4}
        cornerRadius="400um"
        pcbX={-4.5}
      />
      <solderpaste
        shape="rect"
        width={2}
        height={1.4}
        cornerRadius={0.25}
        pcbRotation={30}
        pcbX={-1.5}
      />
      <solderpaste
        shape="rect"
        width={2}
        height={1.4}
        cornerRadius={0}
        pcbX={1.5}
      />
      <solderpaste shape="rect" width={2} height={1.4} pcbX={4.5} />
      <pcbnotetext
        text="0.4mm / rotated 0.25mm / zero / omitted"
        pcbY={-2}
        fontSize={0.45}
      />
    </board>,
  )
  await circuit.renderUntilSettled()
  await expect(circuit).toMatchPcbSnapshot(import.meta.path, {
    showSolderPaste: true,
  })
})

test("explicit paste keeps numeric and unit corner radii, including zero", () => {
  const [rectangle, rotated, zero, omitted] = circuit.db.pcb_solder_paste.list()
  expect(rectangle).toMatchObject({ shape: "rect", corner_radius: 0.4 })
  expect(rotated).toMatchObject({
    shape: "rotated_rect",
    corner_radius: 0.25,
  })
  expect(Reflect.get(rotated!, "ccw_rotation")).toBeCloseTo(30, 8)
  expect(zero).toMatchObject({ shape: "rect", corner_radius: 0 })
  expect(omitted).not.toHaveProperty("corner_radius")
})
