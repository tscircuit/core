import { expect, test } from "bun:test"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("drc out-of-board check uses rotated courtyard pill dimensions", async () => {
  const { circuit } = getTestFixture()

  circuit.add(
    <board width="20mm" height="20mm">
      <pcbnotetext
        pcbX={-3}
        pcbY={-8}
        fontSize={0.8}
        text="90deg 8x3->3x8: U_FIT inside, U_OVER outside"
      />
      <chip
        name="U_FIT"
        pcbX={8.5}
        pcbY={0}
        pcbRotation={90}
        footprint={
          <footprint>
            <smtpad
              shape="rect"
              width={0.5}
              height={0.5}
              pcbX={0}
              pcbY={0}
              portHints={["pin1"]}
            />
            <courtyardpill
              pcbX={0}
              pcbY={0}
              width={8}
              height={3}
              radius={1.5}
            />
          </footprint>
        }
      />
      <pcbnotetext pcbX={5} pcbY={0} fontSize={0.7} text="U_FIT ok" />

      <chip
        name="U_OVER"
        pcbX={0}
        pcbY={8.5}
        pcbRotation={90}
        footprint={
          <footprint>
            <smtpad
              shape="rect"
              width={0.5}
              height={0.5}
              pcbX={0}
              pcbY={0}
              portHints={["pin1"]}
            />
            <courtyardpill
              pcbX={0}
              pcbY={0}
              width={8}
              height={3}
              radius={1.5}
            />
          </footprint>
        }
      />
      <pcbnotetext pcbX={0} pcbY={3.5} fontSize={0.7} text="U_OVER +2.5mm" />
    </board>,
  )

  await circuit.renderUntilSettled()

  const outOfBoardErrors = circuit.db.pcb_component_outside_board_error.list()
  expect(outOfBoardErrors).toHaveLength(1)
  expect(outOfBoardErrors[0]!.message).toContain("U_OVER")

  expect(circuit).toMatchPcbSnapshot(import.meta.path, {
    shouldDrawErrors: true,
    showCourtyards: true,
  })
})
