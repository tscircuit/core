import { simulation } from "lib/namespaced-elements"
import { expect, test } from "bun:test"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("IBIS references and model selections must name mapped vendor pins", async () => {
  for (const invalidBinding of [
    { ibisPinNameToReferencePortLabels: { "2": { pullup: "VCC" } } },
    { ibisPinNameToModelName: { "2": "BUFFER" } },
  ]) {
    const { circuit } = getTestFixture()
    circuit.add(
      <board routingDisabled>
        <chip
          name="U1"
          footprint="soic4"
          pinLabels={{ pin1: "DATA", pin2: "VCC" }}
        />
        <simulation.ibismodel
          componentRef=".U1"
          ibisModelUrl="models/model.ibs"
          ibisComponentName="BUFFER"
          ibisPinNameToPortLabel={{ "1": "DATA" }}
          {...invalidBinding}
        />
      </board>,
    )
    await expect(circuit.renderUntilSettled()).rejects.toThrow(
      'IBIS pin "2" is referenced but not present in ibisPinNameToPortLabel',
    )
  }
})
