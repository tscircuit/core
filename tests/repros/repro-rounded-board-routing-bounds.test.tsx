import { expect, test } from "bun:test"
import { getSimpleRouteJsonFromCircuitJson } from "lib/utils/autorouting/getSimpleRouteJsonFromCircuitJson"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("rounded board routing bounds match the board outline", async () => {
  const { circuit } = getTestFixture()
  circuit.add(
    <board width="30mm" height="20mm" borderRadius="1mm" autorouter="default">
      <pcbnotetext
        pcbX={0}
        pcbY={7.5}
        fontSize="0.8mm"
        text="Rounded board: routes must stay inside the 30 x 20 outline"
      />
      <resistor
        name="R1"
        resistance="1k"
        footprint="0402"
        pcbX={-13}
        pcbY={-9}
      />
      <resistor
        name="R2"
        resistance="1k"
        footprint="0402"
        pcbX={13}
        pcbY={-9}
      />
      <chip name="U1" footprint="soic8" pcbX={0} pcbY={-7} />
      <trace from=".R1 > .pin2" to=".R2 > .pin1" width="0.9mm" />
    </board>,
  )
  await circuit.renderUntilSettled()

  const pcbBoard = circuit.db.pcb_board.list()[0]!
  expect(pcbBoard.outline!.length).toBeGreaterThan(4)

  const { simpleRouteJson } = getSimpleRouteJsonFromCircuitJson({
    db: circuit.db,
  })
  expect(simpleRouteJson.bounds).toEqual({
    minX: -16,
    maxX: 16,
    minY: -11,
    maxY: 11,
  })

  const boardEdgeErrors = circuit.db.pcb_trace_error
    .list()
    .filter((e) => e.message.includes("board edge"))
  expect(boardEdgeErrors.length).toBeGreaterThan(0)

  expect(circuit).toMatchPcbSnapshot(import.meta.path, {
    shouldDrawErrors: true,
  })
})
