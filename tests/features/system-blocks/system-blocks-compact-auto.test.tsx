import { expect, test } from "bun:test"
import { systemblock } from "lib"
import { getTestFixture } from "tests/fixtures/get-test-fixture"
import { assertSystemGeometry } from "./assert-system-geometry"

test("compact automatic layout sizes a narrow title vertically", () => {
  const { circuit } = getTestFixture()
  circuit.add(
    <systemblock.page name="power">
      <systemblock.component name="input" displayName="PD IN" />
      <systemblock.component
        name="regulator"
        displayName="Power supply controller"
        width={19}
      />
      <systemblock.connection from="input" to="regulator" />
    </systemblock.page>,
  )
  circuit.render()
  assertSystemGeometry(circuit.getCircuitJson())
  const [input, regulator] = circuit.db.system_block_component.list()
  expect(input.width).toBe(18)
  expect(input.height).toBe(7)
  expect(regulator.height).toBeGreaterThan(input.height)
})
