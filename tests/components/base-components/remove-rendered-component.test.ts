import { expect, test } from "bun:test"
import { Board, Circuit, Resistor } from "lib"
import "tests/fixtures/extend-expect-circuit-snapshot"

test("removing a rendered resistor clears its records and keeps its sibling", async () => {
  const circuit = new Circuit()
  const board = new Board({ width: 10, height: 10, routingDisabled: true })
  const removed = new Resistor({
    name: "R1",
    resistance: 1000,
    footprint: "0402",
    pcbX: -2,
  })
  const kept = new Resistor({
    name: "R2",
    resistance: 2000,
    footprint: "0402",
    pcbX: 2,
  })
  circuit.add(board)
  board.add(removed)
  board.add(kept)
  await circuit.renderUntilSettled()
  expect(circuit.db.pcb_component.list()).toHaveLength(2)

  board.remove(removed)
  await circuit.renderUntilSettled()
  const circuitJson = circuit.getCircuitJson()
  await expect(circuitJson).toMatchPcbSnapshot(import.meta.path)
  await expect(circuitJson).toMatchSchematicSnapshot(import.meta.path)

  expect(board.selectOne(".R1")).toBeNull()
  expect(circuit.db.source_component.list().map((c) => c.name)).toEqual(["R2"])
  expect(circuit.db.source_port.list()).toHaveLength(2)
  expect(circuit.db.pcb_component.list()).toHaveLength(1)
  expect(circuit.db.pcb_port.list()).toHaveLength(2)
  expect(circuit.db.pcb_smtpad.list()).toHaveLength(2)
  expect(circuit.db.schematic_component.list()).toHaveLength(1)
  expect(circuit.db.schematic_port.list()).toHaveLength(2)
  expect(circuit.db.cad_component.list()).toHaveLength(1)
})
