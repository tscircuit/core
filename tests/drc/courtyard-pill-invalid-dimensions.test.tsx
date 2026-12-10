import { expect, test } from "bun:test"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("invalid non-positive courtyardpill size reports creation error without breaking board placement DRC", async () => {
  const { circuit } = getTestFixture()

  circuit.add(
    <board width="20mm" height="20mm">
      <pcbnotetext
        pcbX={0}
        pcbY={-8}
        fontSize={0.8}
        text="Bad pill isolated; U_OVER DRC still runs"
      />
      <chip
        name="U_BAD"
        pcbX={-4}
        pcbY={0}
        footprint={
          <footprint>
            <smtpad
              shape="rect"
              width={1}
              height={1}
              pcbX={0}
              pcbY={0}
              portHints={["pin1"]}
            />
            <courtyardpill
              pcbX={0}
              pcbY={0}
              width={-8}
              height={3}
              radius={1.5}
            />
          </footprint>
        }
      />
      <chip
        name="U_OVER"
        pcbX={8}
        pcbY={8}
        footprint={
          <footprint>
            <smtpad
              shape="rect"
              width={1}
              height={1}
              pcbX={0}
              pcbY={0}
              portHints={["pin1"]}
            />
            <courtyardrect pcbX={0} pcbY={0} width={8} height={3} />
          </footprint>
        }
      />
    </board>,
  )

  await circuit.renderUntilSettled()

  expect(circuit.db.pcb_courtyard_pill.list()).toHaveLength(0)
  expect(
    circuit.db.source_failed_to_create_component_error.list(),
  ).toHaveLength(1)
  expect(circuit.db.source_runtime_error.list()).toHaveLength(0)

  const outOfBoardErrors = circuit.db.pcb_component_outside_board_error.list()
  expect(outOfBoardErrors).toHaveLength(1)
  expect(outOfBoardErrors[0]!.message).toContain("U_OVER")

  expect(circuit).toMatchPcbSnapshot(import.meta.path, {
    shouldDrawErrors: true,
    showCourtyards: true,
  })
})
