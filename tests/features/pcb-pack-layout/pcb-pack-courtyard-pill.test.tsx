import { expect, test } from "bun:test"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("pcbPack moves and orients courtyardpill with packed chips without courtyard overlap", () => {
  const { circuit } = getTestFixture()

  circuit.add(
    <board width="28mm" height="20mm" pcbPack pcbGap="0.5mm" routingDisabled>
      <pcbnotetext
        pcbX={0}
        pcbY={8}
        fontSize={0.85}
        text="pcbPack transforms CourtyardPill"
      />
      <chip
        name="U1"
        pinLabels={{ pin1: "A", pin2: "B" }}
        footprint={
          <footprint>
            <smtpad
              shape="rect"
              width={0.8}
              height={0.8}
              pcbX={-1}
              pcbY={0}
              portHints={["pin1"]}
            />
            <smtpad
              shape="rect"
              width={0.8}
              height={0.8}
              pcbX={3}
              pcbY={0}
              portHints={["pin2"]}
            />
            <courtyardpill
              pcbX={1}
              pcbY={0}
              width={8}
              height={3}
              radius={1.5}
            />
          </footprint>
        }
      />
      <chip
        name="U2"
        pinLabels={{ pin1: "A", pin2: "B" }}
        connections={{ pin1: ".U1 > .pin2" }}
        footprint={
          <footprint>
            <smtpad
              shape="rect"
              width={0.8}
              height={0.8}
              pcbX={-1}
              pcbY={0}
              portHints={["pin1"]}
            />
            <smtpad
              shape="rect"
              width={0.8}
              height={0.8}
              pcbX={3}
              pcbY={0}
              portHints={["pin2"]}
            />
            <courtyardpill
              pcbX={1}
              pcbY={0}
              width={8}
              height={3}
              radius={1.5}
            />
          </footprint>
        }
      />
    </board>,
  )

  circuit.render()

  const components = circuit.db.pcb_component.list()
  const pills = circuit.db.pcb_courtyard_pill.list()
  const pads = circuit.db.pcb_smtpad.list()

  expect(components).toHaveLength(2)
  expect(pills).toHaveLength(2)

  // Each pill center is authored at the midpoint of its two pads ((-1+3)/2 = 1, 0),
  // so after packing + rotation it must still sit at the midpoint of its two pads
  // and align its longer dimension with the pad separation axis.
  const u1Pads = pads.filter(
    (pad): pad is Extract<typeof pad, { shape: "rect" }> =>
      pad.shape === "rect" &&
      pad.pcb_component_id === components[0]!.pcb_component_id,
  )
  const u1Pill = pills.find(
    (pill) => pill.pcb_component_id === components[0]!.pcb_component_id,
  )!
  expect(u1Pill.center.x).toBeCloseTo((u1Pads[0]!.x + u1Pads[1]!.x) / 2, 5)
  expect(u1Pill.center.y).toBeCloseTo((u1Pads[0]!.y + u1Pads[1]!.y) / 2, 5)
  expect(
    (u1Pill.width - u1Pill.height) *
      (Math.abs(u1Pads[1]!.x - u1Pads[0]!.x) -
        Math.abs(u1Pads[1]!.y - u1Pads[0]!.y)),
  ).toBeGreaterThan(0)

  const u2Pads = pads.filter(
    (pad): pad is Extract<typeof pad, { shape: "rect" }> =>
      pad.shape === "rect" &&
      pad.pcb_component_id === components[1]!.pcb_component_id,
  )
  const u2Pill = pills.find(
    (pill) => pill.pcb_component_id === components[1]!.pcb_component_id,
  )!
  expect(u2Pill.center.x).toBeCloseTo((u2Pads[0]!.x + u2Pads[1]!.x) / 2, 5)
  expect(u2Pill.center.y).toBeCloseTo((u2Pads[0]!.y + u2Pads[1]!.y) / 2, 5)
  expect(
    (u2Pill.width - u2Pill.height) *
      (Math.abs(u2Pads[1]!.x - u2Pads[0]!.x) -
        Math.abs(u2Pads[1]!.y - u2Pads[0]!.y)),
  ).toBeGreaterThan(0)

  const separatedAlongX =
    Math.abs(u1Pill.center.x - u2Pill.center.x) >=
    (u1Pill.width + u2Pill.width) / 2 - 1e-3
  const separatedAlongY =
    Math.abs(u1Pill.center.y - u2Pill.center.y) >=
    (u1Pill.height + u2Pill.height) / 2 - 1e-3
  expect(separatedAlongX || separatedAlongY).toBe(true)

  expect(circuit).toMatchPcbSnapshot(import.meta.path, { showCourtyards: true })
})
