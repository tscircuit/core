import { expect, test } from "bun:test"
import type { FabricationNoteRect } from "lib/components/primitive-components/FabricationNoteRect"
import type { PcbNoteRect } from "lib/components/primitive-components/PcbNoteRect"
import { Fragment } from "react"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("pcbnoterect and fabricationnoterect follow quarter-turn parent rotations on top and bottom layers", async () => {
  const { circuit } = getTestFixture({
    platform: { schematicDisabled: true },
  })

  const angles = [0, 90, 180, 270] as const

  circuit.add(
    <board width={50} height={38} routingDisabled>
      <pcbnotetext
        text="PCB Note & Fab Note Rects: 0 / 90 / 180 / 270 deg"
        pcbX={0}
        pcbY={17}
        fontSize={0.65}
      />
      {(["top", "bottom"] as const).flatMap((layer, row) =>
        angles.map((rotation, col) => {
          const x = -16.5 + col * 11
          const y = 9.5 - row * 12.5
          return (
            <Fragment key={`${layer}-${rotation}`}>
              <pcbnotetext
                text={`${layer} ${rotation}deg`}
                pcbX={x}
                pcbY={y + 5.2}
                fontSize={0.55}
              />
              <chip
                name={`U_${layer.toUpperCase()}_${rotation}`}
                pcbX={x}
                pcbY={y}
                pcbRotation={rotation}
                layer={layer}
                pinLabels={{ pin1: "A", pin2: "B" }}
                footprint={
                  <footprint>
                    <smtpad
                      pcbX={-2.5}
                      pcbY={0}
                      width={1}
                      height={1}
                      shape="rect"
                      portHints={["pin1"]}
                    />
                    <smtpad
                      pcbX={2.5}
                      pcbY={0}
                      width={1}
                      height={1}
                      shape="rect"
                      portHints={["pin2"]}
                    />
                    <pcbnoterect
                      width={8}
                      height={3}
                      strokeWidth={0.15}
                      color="#00ffcc"
                    />
                    <fabricationnoterect
                      width={7}
                      height={2}
                      strokeWidth={0.15}
                      color="#ffaa00"
                    />
                  </footprint>
                }
              />
            </Fragment>
          )
        }),
      )}
      <pcbnotetext text="group 90deg" pcbX={-11} pcbY={-10} fontSize={0.55} />
      <group pcbX={-11} pcbY={-14} pcbRotation={90}>
        <pcbnoterect width={6} height={2} strokeWidth={0.15} color="#00ffcc" />
        <fabricationnoterect
          width={5}
          height={1.5}
          strokeWidth={0.15}
          color="#ffaa00"
        />
      </group>
      <pcbnotetext
        text="group 90 + chip 90"
        pcbX={4}
        pcbY={-10}
        fontSize={0.55}
      />
      <group pcbX={4} pcbY={-14} pcbRotation={90}>
        <chip
          name="U_GROUP_90_CHIP_90"
          pcbRotation={90}
          pinLabels={{ pin1: "A", pin2: "B" }}
          footprint={
            <footprint>
              <smtpad
                pcbX={-2.5}
                pcbY={0}
                width={1}
                height={1}
                shape="rect"
                portHints={["pin1"]}
              />
              <smtpad
                pcbX={2.5}
                pcbY={0}
                width={1}
                height={1}
                shape="rect"
                portHints={["pin2"]}
              />
              <pcbnoterect
                width={8}
                height={3}
                strokeWidth={0.15}
                color="#00ffcc"
              />
              <fabricationnoterect
                width={7}
                height={2}
                strokeWidth={0.15}
                color="#ffaa00"
              />
            </footprint>
          }
        />
      </group>
    </board>,
  )

  await circuit.renderUntilSettled()

  const pcbComponents = circuit.db.pcb_component.list()
  const sourceComponents = circuit.db.source_component.list()
  const pcbNoteRects = circuit.db.pcb_note_rect.list()
  const fabNoteRects = circuit.db.pcb_fabrication_note_rect.list()
  const pads = circuit.db.pcb_smtpad.list()

  for (const sourceComponent of sourceComponents) {
    const pcbComponent = pcbComponents.find(
      (c) => c.source_component_id === sourceComponent.source_component_id,
    )!
    const componentPads = pads.filter(
      (p) =>
        p.pcb_component_id === pcbComponent.pcb_component_id &&
        p.shape === "rect",
    )
    expect(componentPads).toHaveLength(2)

    // Derive expected long axis directly from emitted pad coordinates.
    const pad0 = componentPads[0]!
    const pad1 = componentPads[1]!
    if (pad0.shape !== "rect" || pad1.shape !== "rect") {
      throw new Error("Expected rectangular pads")
    }
    const padSpanX = Math.abs(pad0.x - pad1.x)
    const padSpanY = Math.abs(pad0.y - pad1.y)
    const isVertical = padSpanY > padSpanX

    const noteRect = pcbNoteRects.find(
      (r) => r.pcb_component_id === pcbComponent.pcb_component_id,
    )!
    const fabRect = fabNoteRects.find(
      (r) => r.pcb_component_id === pcbComponent.pcb_component_id,
    )!

    expect({
      name: sourceComponent.name,
      width: noteRect.width,
      height: noteRect.height,
    }).toEqual({
      name: sourceComponent.name,
      width: isVertical ? 3 : 8,
      height: isVertical ? 8 : 3,
    })

    expect({
      name: sourceComponent.name,
      width: fabRect.width,
      height: fabRect.height,
    }).toEqual({
      name: sourceComponent.name,
      width: isVertical ? 2 : 7,
      height: isVertical ? 7 : 2,
    })
  }

  for (const noteRectComp of circuit.selectAll(
    "pcbnoterect",
  ) as PcbNoteRect[]) {
    const emitted = circuit.db.pcb_note_rect.get(
      noteRectComp.pcb_note_rect_id!,
    )!
    const size = noteRectComp.getPcbSize()
    expect(size.width).toBeCloseTo(emitted.width, 6)
    expect(size.height).toBeCloseTo(emitted.height, 6)
  }

  for (const fabRectComp of circuit.selectAll(
    "fabricationnoterect",
  ) as FabricationNoteRect[]) {
    const emitted = circuit.db.pcb_fabrication_note_rect.get(
      fabRectComp.fabrication_note_rect_id!,
    )!
    const size = fabRectComp.getPcbSize()
    expect(size.width).toBeCloseTo(emitted.width, 6)
    expect(size.height).toBeCloseTo(emitted.height, 6)
  }

  // Group-level rotated rects (not owned by a component)
  const groupNoteRect = pcbNoteRects.find((r) => !r.pcb_component_id)!
  const groupFabRect = fabNoteRects.find((r) => !r.pcb_component_id)!
  expect({ width: groupNoteRect.width, height: groupNoteRect.height }).toEqual({
    width: 2,
    height: 6,
  })
  expect({ width: groupFabRect.width, height: groupFabRect.height }).toEqual({
    width: 1.5,
    height: 5,
  })

  await expect(circuit).toMatchPcbSnapshot(import.meta.path, {
    width: 1200,
    height: 900,
    showPcbNotes: true,
    showFabricationNotes: true,
  })
})
