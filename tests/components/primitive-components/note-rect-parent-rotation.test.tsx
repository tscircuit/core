import { expect, test } from "bun:test"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("pcbnoterect and fabricationnoterect swap dimensions for 90°/270° parent rotations and flip bottom layers", async () => {
  const { circuit } = getTestFixture({
    platform: { schematicDisabled: true },
  })

  const makeFootprint = () => (
    <footprint>
      <smtpad
        pcbX={-2.5}
        pcbY={0}
        width={1.2}
        height={1.2}
        shape="rect"
        portHints={["pin1"]}
      />
      <smtpad
        pcbX={2.5}
        pcbY={0}
        width={1.2}
        height={1.2}
        shape="rect"
        portHints={["pin2"]}
      />
      <pcbnoterect width={8} height={3} strokeWidth={0.15} color="#00ffcc" />
      <fabricationnoterect
        width={7}
        height={2}
        strokeWidth={0.12}
        color="#ffaa00"
      />
    </footprint>
  )

  circuit.add(
    <board width={46} height={14} routingDisabled>
      <chip
        name="U_0"
        pcbX={-16}
        pcbY={0}
        pcbRotation={0}
        pinLabels={{ pin1: "A", pin2: "B" }}
        footprint={makeFootprint()}
      />
      <chip
        name="U_90"
        pcbX={-6}
        pcbY={0}
        pcbRotation={90}
        pinLabels={{ pin1: "A", pin2: "B" }}
        footprint={makeFootprint()}
      />
      <chip
        name="U_180"
        pcbX={4}
        pcbY={0}
        pcbRotation={180}
        pinLabels={{ pin1: "A", pin2: "B" }}
        footprint={makeFootprint()}
      />
      <chip
        name="U_270"
        pcbX={14}
        pcbY={0}
        pcbRotation={270}
        pinLabels={{ pin1: "A", pin2: "B" }}
        footprint={makeFootprint()}
      />
      <chip
        name="U_BOT90"
        pcbX={20}
        pcbY={0}
        pcbRotation={90}
        layer="bottom"
        pinLabels={{ pin1: "A", pin2: "B" }}
        footprint={makeFootprint()}
      />
    </board>,
  )

  await circuit.renderUntilSettled()

  const components = circuit.db.pcb_component.list()
  const sourceComponents = circuit.db.source_component.list()
  const getPcbCompId = (name: string) => {
    const src = sourceComponents.find((c) => c.name === name)!
    return components.find(
      (c) => c.source_component_id === src.source_component_id,
    )!.pcb_component_id
  }

  const noteRects = circuit.db.pcb_note_rect.list()
  const fabRects = circuit.db.pcb_fabrication_note_rect.list()

  const expected: Record<
    string,
    {
      noteW: number
      noteH: number
      fabW: number
      fabH: number
      layer: "top" | "bottom"
    }
  > = {
    U_0: { noteW: 8, noteH: 3, fabW: 7, fabH: 2, layer: "top" },
    U_90: { noteW: 3, noteH: 8, fabW: 2, fabH: 7, layer: "top" },
    U_180: { noteW: 8, noteH: 3, fabW: 7, fabH: 2, layer: "top" },
    U_270: { noteW: 3, noteH: 8, fabW: 2, fabH: 7, layer: "top" },
    U_BOT90: { noteW: 3, noteH: 8, fabW: 2, fabH: 7, layer: "bottom" },
  }

  for (const [name, exp] of Object.entries(expected)) {
    const pcbComponentId = getPcbCompId(name)
    const noteRect = noteRects.find(
      (r) => r.pcb_component_id === pcbComponentId,
    )!
    const fabRect = fabRects.find((r) => r.pcb_component_id === pcbComponentId)!

    expect(noteRect.width).toBeCloseTo(exp.noteW, 4)
    expect(noteRect.height).toBeCloseTo(exp.noteH, 4)
    expect(noteRect.layer).toBe(exp.layer)

    expect(fabRect.width).toBeCloseTo(exp.fabW, 4)
    expect(fabRect.height).toBeCloseTo(exp.fabH, 4)
    expect(fabRect.layer).toBe(exp.layer)
  }

  await expect(circuit).toMatchPcbSnapshot(import.meta.path, {
    width: 1200,
    height: 460,
    showPcbNotes: true,
    showFabricationNotes: true,
  })
})
