import { expect, test } from "bun:test"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("a centered plated hole with a rectangular pad anchors its copper pour", async () => {
  const { circuit } = getTestFixture()
  circuit.add(
    <board width={8} height={6} layers={4} schematicDisabled>
      <chip
        name="J1"
        footprint={
          <footprint>
            <platedhole
              portHints={["pin1"]}
              shape="circular_hole_with_rect_pad"
              holeDiameter={1}
              rectPadWidth={2}
              rectPadHeight={2}
            />
          </footprint>
        }
      />
      <net name="VCC" connectsTo={[".J1 > .pin1"]} />
      <copperpour
        layer="inner1"
        connectsTo="net.VCC"
        useThermalReliefs={false}
      />
    </board>,
  )
  await circuit.renderUntilSettled()
  const [pad] = circuit.db.pcb_plated_hole.list()
  expect(pad).toMatchObject({ hole_offset_x: 0, hole_offset_y: 0 })
  expect(circuit.db.pcb_copper_pour.list()).toHaveLength(1)
})
