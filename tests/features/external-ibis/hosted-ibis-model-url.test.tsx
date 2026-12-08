import { expect, test } from "bun:test"
import { simulation } from "lib/namespaced-elements"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("IBIS models report hosted URLs that require a newer asset format", async () => {
  const { circuit } = getTestFixture()
  circuit.add(
    <board routingDisabled>
      <chip name="U1" footprint="soic4" pinLabels={{ pin1: "DQ" }} />
      <simulation.ibismodel
        componentRef=".U1"
        ibisModelUrl="https://example.com/chip.ibs"
        ibisComponentName="DRIVER"
        ibisPinNameToPortLabel={{ "1": "DQ" }}
      />
    </board>,
  )

  await expect(circuit.renderUntilSettled()).rejects.toThrow(
    'IBIS model for ".U1" requires a project-relative ibisModelUrl.',
  )
})
