import { expect, test } from "bun:test"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

// Asymmetric footprint-local mm points (+X right, +Y top), with opposite body
// corners marked by copper pads. Nested placement must move both identically.
const bodyOutline = [
  { x: 1, y: 0.2 },
  { x: 2, y: 0.2 },
  { x: 2, y: 1.2 },
  { x: 1, y: 1.2 },
]

test("body corners follow pads through nested rotated groups and a bottom-side chip", async () => {
  const { circuit } = getTestFixture()
  circuit.add(
    <board width={16} height={10} routingDisabled>
      <group pcbX={3} pcbY={-2} pcbRotation={30}>
        <group pcbX={-4} pcbY={3} pcbRotation={-45}>
          <chip
            name="U_NESTED"
            pcbX={2}
            pcbY={1}
            pcbRotation={90}
            layer="bottom"
            pcbBodyOutline={bodyOutline}
            footprint={
              <footprint>
                <smtpad
                  portHints={["1"]}
                  pcbX={1}
                  pcbY={0.2}
                  radius={0.1}
                  shape="circle"
                />
                <smtpad
                  portHints={["2"]}
                  pcbX={2}
                  pcbY={1.2}
                  radius={0.1}
                  shape="circle"
                />
                <courtyardoutline outline={bodyOutline} />
                <fabricationnotepath route={[...bodyOutline, bodyOutline[0]]} />
              </footprint>
            }
          />
        </group>
      </group>
      <pcbnotetext
        pcbY={4.1}
        text="Nested 30 / -45 deg groups; bottom chip at 90 deg"
        fontSize={0.4}
      />
      <pcbnotetext
        pcbY={-4.1}
        text="Gray body corners coincide with the two copper pads"
        fontSize={0.4}
      />
    </board>,
  )
  await circuit.renderUntilSettled()
  const chip = circuit.db.pcb_component.list()[0]
  const pads = circuit.db.pcb_smtpad.list()
  const firstPad = pads.find((pad) => pad.port_hints?.includes("1"))!
  const secondPad = pads.find((pad) => pad.port_hints?.includes("2"))!
  if (firstPad.shape !== "circle" || secondPad.shape !== "circle") {
    throw new Error("Expected two circular body-corner marker pads")
  }
  expect(chip.body_outline![0].x).toBeCloseTo(firstPad.x, 8)
  expect(chip.body_outline![0].y).toBeCloseTo(firstPad.y, 8)
  expect(chip.body_outline![2].x).toBeCloseTo(secondPad.x, 8)
  expect(chip.body_outline![2].y).toBeCloseTo(secondPad.y, 8)
  expect(circuit.db.pcb_component_courtyard_size_warning.list()).toHaveLength(0)
  await expect(circuit).toMatchPcbSnapshot(import.meta.path, {
    layer: "bottom",
    showCourtyards: true,
  })
})
