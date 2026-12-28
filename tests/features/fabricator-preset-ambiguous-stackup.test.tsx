import { expect, test } from "bun:test"
import { pcb_stackup } from "circuit-json"
import { getBoardStackupFixture } from "tests/fixtures/get-board-stackup-fixture"

test("unambiguous 2-layer 1.6mm fr4 board resolves cleanly with zero warnings", async () => {
  const circuit = await getBoardStackupFixture({
    width: 20,
    height: 20,
    layers: 2,
    thickness: "1.6mm",
    fabricatorPreset: "jlcpcb_standard",
    material: "fr4",
  })
  const stackups = circuit.db.pcb_stackup.list()
  expect(stackups).toHaveLength(1)
  expect(pcb_stackup.parse(stackups[0]!)).toEqual(stackups[0]!)
  expect(circuit.db.source_property_ignored_warning.list()).toHaveLength(0)
})

test("4-layer 1.0mm fr4 board selects exact JLCPCB construction via jlcpcbStackup", async () => {
  const cases = [
    {
      name: "JLC04101H-3313",
      expectedPrepreg: {
        material_name: "3313 RC57%",
        thickness: 0.0994,
        relative_permittivity: 4.1,
      },
      expectedLayerCount: 9,
    },
    {
      name: "JLC04101H-1080",
      expectedPrepreg: {
        material_name: "1080 RC67%",
        thickness: 0.0764,
        relative_permittivity: 3.91,
      },
      expectedLayerCount: 9,
    },
    {
      name: "JLC04101H-2116",
      expectedPrepreg: {
        material_name: "2116 RC54%",
        thickness: 0.124,
        relative_permittivity: 4.16,
      },
      expectedLayerCount: 11,
    },
    {
      name: "JLC04101H-7628",
      expectedPrepreg: {
        material_name: "7628 RC49%",
        thickness: 0.2104,
        relative_permittivity: 4.4,
      },
      expectedLayerCount: 9,
    },
  ]

  for (const testCase of cases) {
    const circuit = await getBoardStackupFixture({
      width: 100,
      height: 100,
      layers: 4,
      thickness: 1,
      material: "fr4",
      fabricatorPreset: "jlcpcb_standard",
      jlcpcbStackup: testCase.name,
    })
    const stackups = circuit.db.pcb_stackup.list()
    expect(stackups).toHaveLength(1)
    const stackup = stackups[0]!
    expect(pcb_stackup.parse(stackup)).toEqual(stackup)
    expect(stackup.layers).toHaveLength(testCase.expectedLayerCount)
    expect(stackup.layers[2]).toMatchObject(testCase.expectedPrepreg)
    expect(circuit.db.source_property_ignored_warning.list()).toHaveLength(0)
  }
})

test("jlcpcbStackup works standalone without fabricatorPreset", async () => {
  const circuit = await getBoardStackupFixture({
    width: 50,
    height: 50,
    layers: 4,
    thickness: 1,
    material: "fr4",
    jlcpcbStackup: "JLC04101H-3313",
  })
  const stackups = circuit.db.pcb_stackup.list()
  expect(stackups).toHaveLength(1)
  expect(stackups[0]!.layers[2]).toMatchObject({
    material_name: "3313 RC57%",
    thickness: 0.0994,
    relative_permittivity: 4.1,
  })
  expect(circuit.db.source_property_ignored_warning.list()).toHaveLength(0)
})

test("unknown jlcpcbStackup emits warning listing valid constructions and does not fall back silently", async () => {
  const circuit = await getBoardStackupFixture({
    width: 100,
    height: 100,
    layers: 4,
    thickness: 1,
    material: "fr4",
    fabricatorPreset: "jlcpcb_standard",
    jlcpcbStackup: "JLC04101H-9999",
  })
  expect(circuit.db.pcb_stackup.list()).toHaveLength(0)
  const warnings = circuit.db.source_property_ignored_warning.list()
  expect(warnings).toHaveLength(1)
  expect(warnings[0]!.property_name).toBe("jlcpcbStackup")
  expect(warnings[0]!.message).toContain("JLC04101H-9999")
  expect(warnings[0]!.message).toContain(
    "JLC04101H-1080, JLC04101H-2116, JLC04101H-3313, JLC04101H-7628",
  )
})

test("mismatched jlcpcbStackup thickness warns and lists matching constructions", async () => {
  const circuit = await getBoardStackupFixture({
    width: 100,
    height: 100,
    layers: 4,
    thickness: 1,
    material: "fr4",
    fabricatorPreset: "jlcpcb_standard",
    jlcpcbStackup: "JLC04161H-3313",
  })
  expect(circuit.db.pcb_stackup.list()).toHaveLength(0)
  const warnings = circuit.db.source_property_ignored_warning.list()
  expect(warnings).toHaveLength(1)
  expect(warnings[0]!.property_name).toBe("jlcpcbStackup")
  expect(warnings[0]!.message).toContain("JLC04161H-3313")
  expect(warnings[0]!.message).toContain("1.6mm")
  expect(warnings[0]!.message).toContain("1mm")
  expect(warnings[0]!.message).toContain(
    "JLC04101H-1080, JLC04101H-2116, JLC04101H-3313, JLC04101H-7628",
  )
})
