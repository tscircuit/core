import { expect, test } from "bun:test"
import type { CircuitJson } from "circuit-json"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("fabrication note text emits its global PCB rotation", async () => {
  const { circuit } = getTestFixture()

  circuit.add(
    <board width="20mm" height="12mm">
      <fabricationnotetext
        text="DIRECT 30 DEG"
        pcbX={-4}
        pcbY={2}
        pcbRotation={30}
      />
      <group pcbX={4} pcbY={-1} pcbRotation={20}>
        <fabricationnotetext text="GROUP 45 DEG" pcbRotation={25} />
      </group>
    </board>,
  )

  await circuit.renderUntilSettled()

  const fabricationNoteTexts = circuit.db.pcb_fabrication_note_text.list()
  expect(
    fabricationNoteTexts.map(({ text, ccw_rotation }) => ({
      text,
      ccw_rotation,
    })),
  ).toEqual([
    { text: "DIRECT 30 DEG", ccw_rotation: 30 },
    { text: "GROUP 45 DEG", ccw_rotation: 45 },
  ])
  expect(circuit).toMatchPcbSnapshot(import.meta.path)
})

test("fabrication note text compensates for bottom-side mirroring", () => {
  const { circuit } = getTestFixture()

  circuit.add(
    <board width="40mm" height="20mm" routingDisabled>
      <chip
        name="U_BOT_0"
        layer="bottom"
        pcbX={-10}
        pcbY={0}
        pcbRotation={0}
        footprint={
          <footprint>
            <smtpad
              shape="rect"
              portHints={["pin1"]}
              pcbX={0}
              pcbY={0}
              width={1}
              height={1}
            />
            <fabricationnotetext text="FAB0" pcbX={0} pcbY={2} fontSize={1} />
          </footprint>
        }
      />
      <chip
        name="U_BOT_30"
        layer="bottom"
        pcbX={10}
        pcbY={0}
        pcbRotation={30}
        footprint={
          <footprint>
            <smtpad
              shape="rect"
              portHints={["pin1"]}
              pcbX={0}
              pcbY={0}
              width={1}
              height={1}
            />
            <fabricationnotetext text="FAB30" pcbX={0} pcbY={2} fontSize={1} />
          </footprint>
        }
      />
    </board>,
  )

  circuit.render()

  const fab0 = circuit.db.pcb_fabrication_note_text
    .list()
    .find((t) => t.text === "FAB0")!
  const fab30 = circuit.db.pcb_fabrication_note_text
    .list()
    .find((t) => t.text === "FAB30")!

  expect(fab0.layer).toBe("bottom")
  expect(fab0.ccw_rotation).toBe(0)
  expect(fab30.layer).toBe("bottom")
  expect(fab30.ccw_rotation).toBe(30)
})
