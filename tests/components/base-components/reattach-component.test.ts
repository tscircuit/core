import { expect, test } from "bun:test"
import { Board, Circuit, Resistor } from "lib"

test("re-adding the same resistor before render restores its source and ports", async () => {
  const circuit = new Circuit()
  const board = new Board({ width: 10, height: 10 })
  const resistor = new Resistor({
    name: "R1",
    resistance: 1000,
    footprint: "0402",
  })
  circuit.add(board)
  board.add(resistor)
  board.remove(resistor)
  board.add(resistor)
  await circuit.renderUntilSettled()

  expect(circuit.db.source_component.list()).toHaveLength(1)
  expect(
    circuit.db.source_port.list({
      source_component_id: resistor.source_component_id!,
    }),
  ).toHaveLength(2)
  expect(board.childrenPendingRemoval).not.toContain(resistor)
})
