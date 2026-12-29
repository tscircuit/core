import { expect, test } from "bun:test"
import type { FootprintProp } from "@tscircuit/props"
import type { PcbPlatedHole } from "circuit-json"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("Circuit JSON footprint import preserves ccw_rotation on pill and oval plated holes", async () => {
  const footprint: PcbPlatedHole[] = [
    {
      type: "pcb_plated_hole",
      pcb_plated_hole_id: "ph_pill",
      shape: "pill",
      hole_width: 1.6,
      hole_height: 0.6,
      outer_width: 2.2,
      outer_height: 1.2,
      ccw_rotation: 90,
      layers: ["top", "bottom"],
      port_hints: ["pill_pin"],
      x: -2,
      y: 0,
    },
    {
      type: "pcb_plated_hole",
      pcb_plated_hole_id: "ph_oval",
      shape: "oval",
      hole_width: 1.6,
      hole_height: 0.6,
      outer_width: 2.2,
      outer_height: 1.2,
      ccw_rotation: 45,
      layers: ["top", "bottom"],
      port_hints: ["oval_pin"],
      x: 2,
      y: 0,
    },
  ]

  const { circuit } = getTestFixture()
  circuit.add(
    <board width="24mm" height="12mm" routingDisabled schematicDisabled>
      <chip
        name="U1"
        pcbX={-5}
        footprint={footprint as unknown as FootprintProp}
      />
      <chip
        name="U2"
        pcbX={5}
        pcbRotation={30}
        footprint={footprint as unknown as FootprintProp}
      />
    </board>,
  )
  await circuit.renderUntilSettled()

  const json = circuit.getCircuitJson()
  const getCompId = (name: string) => {
    const src = json.find(
      (el) => el.type === "source_component" && el.name === name,
    )
    if (!src || src.type !== "source_component") return undefined
    const pcb = json.find(
      (el) =>
        el.type === "pcb_component" &&
        el.source_component_id === src.source_component_id,
    )
    return pcb && pcb.type === "pcb_component"
      ? pcb.pcb_component_id
      : undefined
  }

  const u1Id = getCompId("U1")
  const u2Id = getCompId("U2")
  expect(u1Id).toBeDefined()
  expect(u2Id).toBeDefined()

  const findHole = (compId: string, hint: string) =>
    json.find(
      (el): el is Extract<PcbPlatedHole, { shape: "pill" | "oval" }> =>
        el.type === "pcb_plated_hole" &&
        el.pcb_component_id === compId &&
        (el.shape === "pill" || el.shape === "oval") &&
        Boolean(el.port_hints?.includes(hint)),
    )

  expect(findHole(u1Id!, "pill_pin")?.ccw_rotation).toBeCloseTo(90, 6)
  expect(findHole(u1Id!, "oval_pin")?.ccw_rotation).toBeCloseTo(45, 6)
  expect(findHole(u2Id!, "pill_pin")?.ccw_rotation).toBeCloseTo(120, 6)
  expect(findHole(u2Id!, "oval_pin")?.ccw_rotation).toBeCloseTo(75, 6)
})

test("subcircuit inflation preserves ccw_rotation on pill and oval plated holes", async () => {
  const { circuit: authored } = getTestFixture()
  authored.add(
    <board width="16mm" height="8mm" routingDisabled schematicDisabled>
      <chip
        name="U1"
        footprint={
          <footprint>
            <platedhole
              shape="pill"
              holeWidth={1.6}
              holeHeight={0.6}
              outerWidth={2.2}
              outerHeight={1.2}
              pcbX={-2}
              pcbY={0}
              pcbRotation={90}
              portHints={["pill_pin"]}
            />
            <platedhole
              shape="oval"
              holeWidth={1.6}
              holeHeight={0.6}
              outerWidth={2.2}
              outerHeight={1.2}
              pcbX={2}
              pcbY={0}
              pcbRotation={45}
              portHints={["oval_pin"]}
            />
          </footprint>
        }
      />
    </board>,
  )
  await authored.renderUntilSettled()

  const { circuit: inflated } = getTestFixture()
  inflated.add(
    <board width="16mm" height="8mm" routingDisabled schematicDisabled>
      <subcircuit name="S1" circuitJson={authored.getCircuitJson()} />
    </board>,
  )
  await inflated.renderUntilSettled()

  const holes = inflated
    .getCircuitJson()
    .filter(
      (el): el is Extract<PcbPlatedHole, { shape: "pill" | "oval" }> =>
        el.type === "pcb_plated_hole" &&
        (el.shape === "pill" || el.shape === "oval"),
    )
  const pill = holes.find((h) => h.port_hints?.includes("pill_pin"))
  const oval = holes.find((h) => h.port_hints?.includes("oval_pin"))

  expect(pill?.ccw_rotation).toBeCloseTo(90, 6)
  expect(oval?.ccw_rotation).toBeCloseTo(45, 6)
})
