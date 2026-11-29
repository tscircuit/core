import { expect, test } from "bun:test"
import { RootCircuit } from "lib/RootCircuit"
import "lib/register-catalogue"

test("anchors board center for top_center, bottom_center, center_left, and center_right", async () => {
  const cases = [
    { alignment: "top_center" as const, expected: { x: 4, y: -7 } },
    { alignment: "bottom_center" as const, expected: { x: 4, y: 3 } },
    { alignment: "center_left" as const, expected: { x: 14, y: -2 } },
    { alignment: "center_right" as const, expected: { x: -6, y: -2 } },
  ]

  for (const { alignment, expected } of cases) {
    const circuit = new RootCircuit()
    circuit.add(
      <board
        width="20mm"
        height="10mm"
        boardAnchorPosition={{ x: 4, y: -2 }}
        boardAnchorAlignment={alignment}
      />,
    )
    await circuit.renderUntilSettled()
    const [pcbBoard] = circuit.db.pcb_board.list()
    expect(pcbBoard?.center).toEqual(expected)
  }
})
