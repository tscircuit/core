import { expect, test } from "bun:test"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("pinheader generates valid PCB footprints for independent pitch, holeDiameter, and platedDiameter props", async () => {
  const { circuit } = getTestFixture()

  circuit.add(
    <board width="40mm" height="20mm" routingDisabled schematicDisabled>
      <pinheader
        name="J1"
        pinCount={2}
        pitch="2.54mm"
        holeDiameter="1mm"
        pcbX={-12}
      />
      <pinheader
        name="J2"
        pinCount={2}
        pitch="2.54mm"
        platedDiameter="1.8mm"
        pcbX={-4}
      />
      <pinheader
        name="J3"
        pinCount={2}
        holeDiameter="1mm"
        platedDiameter="1.8mm"
        pcbX={4}
      />
      <pinheader name="J4" pinCount={2} holeDiameter="1.2mm" pcbX={12} />
    </board>,
  )

  await circuit.renderUntilSettled()

  const json = circuit.getCircuitJson()
  const errors = json.filter((el) => el.type.endsWith("_error"))
  expect(errors).toEqual([])

  const getHolesFor = (name: string) => {
    const src = json.find(
      (el) => el.type === "source_component" && el.name === name,
    )
    expect(src).toBeDefined()
    if (!src || src.type !== "source_component") return []
    const pcbComp = json.find(
      (el) =>
        el.type === "pcb_component" &&
        el.source_component_id === src.source_component_id,
    )
    expect(pcbComp).toBeDefined()
    if (!pcbComp || pcbComp.type !== "pcb_component") return []
    return json.filter(
      (el) =>
        el.type === "pcb_plated_hole" &&
        el.pcb_component_id === pcbComp.pcb_component_id,
    )
  }

  const j1Holes = getHolesFor("J1")
  expect(j1Holes).toHaveLength(2)
  for (const h of j1Holes) {
    expect((h as any).hole_diameter).toBeCloseTo(1, 5)
  }

  const j2Holes = getHolesFor("J2")
  expect(j2Holes).toHaveLength(2)
  for (const h of j2Holes) {
    const outer =
      (h as any).shape === "circular_hole_with_rect_pad"
        ? (h as any).rect_pad_width
        : (h as any).outer_diameter
    expect(outer).toBeCloseTo(1.8, 5)
  }

  const j3Holes = getHolesFor("J3")
  expect(j3Holes).toHaveLength(2)
  for (const h of j3Holes) {
    expect((h as any).hole_diameter).toBeCloseTo(1, 5)
    const outer =
      (h as any).shape === "circular_hole_with_rect_pad"
        ? (h as any).rect_pad_width
        : (h as any).outer_diameter
    expect(outer).toBeCloseTo(1.8, 5)
  }

  const j4Holes = getHolesFor("J4")
  expect(j4Holes).toHaveLength(2)
  for (const h of j4Holes) {
    expect((h as any).hole_diameter).toBeCloseTo(1.2, 5)
  }
})
