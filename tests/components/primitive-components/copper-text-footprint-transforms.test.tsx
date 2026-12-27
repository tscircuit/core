import { expect, test } from "bun:test"
import type { PcbSmtPadCircle } from "circuit-json"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("coppertext inside rotated groups and flipped footprints mirrors position, layer, and world rotation", async () => {
  const { circuit } = getTestFixture()
  circuit.add(
    <board width={32} height={18} routingDisabled schematicDisabled>
      <group pcbX={1} pcbY={-1} pcbRotation={30}>
        <chip
          name="U_TOP"
          layer="top"
          pcbX={-7}
          pcbY={1}
          pcbRotation={90}
          footprint={
            <footprint>
              <smtpad
                shape="circle"
                radius={0.35}
                pcbX={2}
                pcbY={1}
                layer="top"
                portHints={["1"]}
              />
              <coppertext
                text="TOP1"
                fontSize={1.2}
                pcbX={2}
                pcbY={1}
                pcbRotation={15}
                layer="top"
              />
            </footprint>
          }
        />
        <chip
          name="U_BOT"
          layer="bottom"
          pcbX={7}
          pcbY={1}
          pcbRotation={90}
          footprint={
            <footprint>
              <smtpad
                shape="circle"
                radius={0.35}
                pcbX={2}
                pcbY={1}
                layer="top"
                portHints={["1"]}
              />
              <coppertext
                text="BOT1"
                fontSize={1.2}
                pcbX={2}
                pcbY={1}
                pcbRotation={15}
                layer="top"
              />
            </footprint>
          }
        />
      </group>
    </board>,
  )

  await circuit.renderUntilSettled()

  const components = circuit.db.pcb_component.list()
  const pads = circuit.db.pcb_smtpad.list() as PcbSmtPadCircle[]
  const texts = circuit.db.pcb_copper_text.list()
  expect(texts).toHaveLength(2)

  const topComp = components.find((c) => c.layer === "top")!
  const botComp = components.find((c) => c.layer === "bottom")!
  const topPad = pads.find(
    (p) => p.pcb_component_id === topComp.pcb_component_id,
  )!
  const botPad = pads.find(
    (p) => p.pcb_component_id === botComp.pcb_component_id,
  )!
  const topText = texts.find((t) => t.text === "TOP1")!
  const botText = texts.find((t) => t.text === "BOT1")!

  expect(topText.layer).toBe("top")
  expect(topText.anchor_position.x).toBeCloseTo(topPad.x, 7)
  expect(topText.anchor_position.y).toBeCloseTo(topPad.y, 7)
  // Group 30° + Chip 90° + local 15° = 135°
  expect(topText.ccw_rotation).toBeCloseTo(135, 5)

  expect(botText.layer).toBe("bottom")
  expect(botText.anchor_position.x).toBeCloseTo(botPad.x, 7)
  expect(botText.anchor_position.y).toBeCloseTo(botPad.y, 7)
  // Group 30° + Chip 90° - mirrored local 15° = 105°
  expect(botText.ccw_rotation).toBeCloseTo(105, 5)

  await expect(circuit).toMatchPcbSnapshot(import.meta.path)

  // Verify standalone root-level group without board container and clean phase removal
  const { circuit: standalone } = getTestFixture()
  standalone.add(
    <group pcbRotation={60}>
      <coppertext name=" loose_cu " text="REV2" fontSize={2} />
    </group>,
  )
  await standalone.renderUntilSettled()
  const [looseRecord] = standalone.db.pcb_copper_text.list()
  expect(looseRecord.pcb_component_id).toBeUndefined()
  expect(looseRecord.ccw_rotation).toBeCloseTo(60, 5)
  const loosePrim = standalone.selectOne("coppertext")!
  expect(loosePrim.getPcbSize()).toEqual({ width: 8, height: 2 })
  loosePrim.shouldBeRemoved = true
  loosePrim.runRenderPhase("PcbPrimitiveRender")
  expect(standalone.db.pcb_copper_text.list()).toHaveLength(0)
})
