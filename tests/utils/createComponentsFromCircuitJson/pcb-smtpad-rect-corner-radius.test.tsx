import { expect, test } from "bun:test"
import type { AnyCircuitElement } from "circuit-json"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("createComponentsFromCircuitJson preserves corner_radius on rect pcb_smtpad", async () => {
  const footprintCircuitJson: AnyCircuitElement[] = [
    {
      type: "source_component",
      source_component_id: "src_1",
      name: "U1",
      ftype: "simple_chip",
    },
    {
      type: "pcb_component",
      pcb_component_id: "pcb_comp_1",
      source_component_id: "src_1",
      center: { x: 0, y: 0 },
      width: 4,
      height: 2,
      layer: "top",
      rotation: 0,
      obstructs_within_bounds: true,
    },
    {
      type: "pcb_smtpad",
      pcb_smtpad_id: "pad_rounded",
      pcb_component_id: "pcb_comp_1",
      shape: "rect",
      x: -1,
      y: 0,
      width: 1.2,
      height: 0.8,
      corner_radius: 0.15,
      layer: "top",
      port_hints: ["1"],
    },
    {
      type: "pcb_smtpad",
      pcb_smtpad_id: "pad_sharp",
      pcb_component_id: "pcb_comp_1",
      shape: "rect",
      x: 1,
      y: 0,
      width: 1.2,
      height: 0.8,
      layer: "top",
      port_hints: ["2"],
    },
  ]

  const { circuit } = getTestFixture({
    platform: {
      footprintLibraryMap: {
        custom: async () => ({ footprintCircuitJson }),
      },
    },
  })

  circuit.add(
    <board width={16} height={10} routingDisabled schematicDisabled>
      <chip name="U1" footprint="custom:rounded_rect" pcbX={-4} pcbY={0} />
      <chip
        name="U2"
        footprint="custom:rounded_rect"
        pcbX={4}
        pcbY={0}
        pcbRotation={45}
      />
    </board>,
  )

  await circuit.renderUntilSettled()

  const u1Id = circuit.selectOne(".U1")!.pcb_component_id!
  const u2Id = circuit.selectOne(".U2")!.pcb_component_id!

  const u1Pads = circuit.db.pcb_smtpad
    .list({ pcb_component_id: u1Id })
    .filter((p) => p.shape === "rect")
    .sort((a, b) => a.x - b.x)
  expect(u1Pads).toHaveLength(2)
  expect(u1Pads[0]!.corner_radius).toBe(0.15)
  expect(u1Pads[1]!.corner_radius).toBeUndefined()

  const u2Pads = circuit.db.pcb_smtpad
    .list({ pcb_component_id: u2Id })
    .filter((p) => p.shape === "rotated_rect")
    .sort((a, b) => a.x - b.x)
  expect(u2Pads).toHaveLength(2)
  expect(u2Pads[0]!.corner_radius).toBe(0.15)
  expect(u2Pads[1]!.corner_radius).toBeUndefined()
})
