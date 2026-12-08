import { expect, test } from "bun:test"
import { systemblock } from "lib"
import { getTestFixture } from "tests/fixtures/get-test-fixture"
import { assertSystemGeometry } from "./assert-system-geometry"

test("compact automatic layout reduces page area and sizes a narrow title vertically", () => {
  function render(density: "standard" | "compact") {
    const { circuit } = getTestFixture()
    circuit.add(
      <systemblock.page name="power" density={density}>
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
    return circuit.db
  }
  const standard = render("standard").system_block_page.list()[0]
  const compact = render("compact")
  const page = compact.system_block_page.list()[0]
  expect(page.width * page.height).toBeLessThan(
    standard.width * standard.height,
  )
  const [input, regulator] = compact.system_block_component.list()
  expect(regulator.height).toBeGreaterThan(input.height)
})
