import { expect, test } from "bun:test"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("fabricationnotetext on bottom-side footprints is rotated 180 degrees from silkscreentext", () => {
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
            <silkscreentext text="SLK0" pcbX={0} pcbY={-2} fontSize={1} />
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
            <silkscreentext text="SLK30" pcbX={0} pcbY={-2} fontSize={1} />
          </footprint>
        }
      />
    </board>,
  )

  circuit.render()

  const fab0 = circuit.db.pcb_fabrication_note_text
    .list()
    .find((t) => t.text === "FAB0")!
  const slk0 = circuit.db.pcb_silkscreen_text
    .list()
    .find((t) => t.text === "SLK0")!
  const fab30 = circuit.db.pcb_fabrication_note_text
    .list()
    .find((t) => t.text === "FAB30")!
  const slk30 = circuit.db.pcb_silkscreen_text
    .list()
    .find((t) => t.text === "SLK30")!

  // SilkscreenText compensates for bottom-side mirroring; FabricationNoteText does not
  expect(slk0.layer).toBe("bottom")
  expect(slk0.ccw_rotation).toBe(0)
  expect(fab0.layer).toBe("bottom")
  expect(fab0.ccw_rotation).toBe(180) // Bug: expected 0

  expect(slk30.layer).toBe("bottom")
  expect(slk30.ccw_rotation).toBe(330)
  expect(fab30.layer).toBe("bottom")
  expect(fab30.ccw_rotation).toBe(150) // Bug: expected 330

  expect(circuit).toMatchPcbSnapshot(import.meta.path)
})
