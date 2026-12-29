import { simulation } from "lib/namespaced-elements"
import { expect, test } from "bun:test"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("IBIS models reject missing and ambiguous physical component or pin selectors", async () => {
  for (const [componentRef, expectedError] of [
    [".missing", "identify one component"],
    ["chip", "identify one component"],
    [".U1", "physical source pin"],
  ]) {
    const { circuit } = getTestFixture()
    circuit.add(
      <board routingDisabled>
        <chip name="U1" footprint="soic4" pinLabels={{ pin1: "DATA" }} />
        <chip name="U2" footprint="soic4" />
        <simulation.ibismodel
          componentRef={componentRef}
          ibisModelUrl="models/model.ibs"
          ibisComponentName="BUFFER"
          ibisPinNameToPortLabel={{ "1": "MISSING" }}
        />
      </board>,
    )
    await expect(circuit.renderUntilSettled()).rejects.toThrow(expectedError)
  }
})
