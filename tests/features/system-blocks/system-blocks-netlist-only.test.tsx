import { expect, test } from "bun:test"
import { systemblock } from "lib"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("netlist-only builds keep system blocks without requiring PCB records", async () => {
  const { circuit } = getTestFixture({ platform: { pcbDisabled: true } })
  circuit.add(
    <board>
      <chip name="U11" footprint="soic8" />
      <capacitor name="C93" capacitance="150uF" footprint="0805" />
      <systemblock.page name="overview">
        <systemblock.component
          name="power"
          pcbComponentNames={["U11", "C93"]}
        />
      </systemblock.page>
    </board>,
  )
  await circuit.renderUntilSettled()
  const [power] = circuit.db.system_block_component.list()
  expect(power.name).toBe("power")
  expect(power.pcb_component_ids).toBeUndefined()
  expect(circuit.db.source_component.list()).toHaveLength(2)
  expect(circuit.db.pcb_component.list()).toHaveLength(0)
})
