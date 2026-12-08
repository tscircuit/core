import { expect, test } from "bun:test"
import { SystemBlockComponent, SystemBlockPage } from "lib"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("a conflicting pin names both boxes and preserves the last successful page", () => {
  const { circuit } = getTestFixture()
  const page = new SystemBlockPage({ name: "power" })
  const input = new SystemBlockComponent({ name: "input", x: -25, y: 0 })
  const output = new SystemBlockComponent({ name: "output", x: 25, y: 0 })
  page.add(input)
  page.add(output)
  circuit.add(page)
  circuit.render()
  const before = structuredClone(circuit.db.system_block_component.list())
  output.setProps({ x: -24 })
  expect(() => circuit.render()).toThrow(
    'Pinned system blocks "input" and "output" overlap',
  )
  expect(circuit.db.system_block_component.list()).toEqual(before)
})
