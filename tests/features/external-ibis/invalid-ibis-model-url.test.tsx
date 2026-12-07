import { expect, test } from "bun:test"
import { simulation } from "lib/namespaced-elements"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("IBIS models reject remote paths and legacy asset props", async () => {
  const { circuit } = getTestFixture()
  const legacyAssetProp = {
    ibisModelAsset: {
      project_relative_path: "models/chip.ibs",
      url: "models/chip.ibs",
      mimetype: "text/plain",
    },
  }
  circuit.add(
    <board routingDisabled>
      <chip name="U1" footprint="soic4" pinLabels={{ pin1: "DQ" }} />
      <simulation.ibismodel
        componentRef=".U1"
        ibisModelUrl="https://example.com/chip.ibs"
        ibisComponentName="DRIVER"
        ibisPinNameToPortLabel={{ "1": "DQ" }}
      />
      <simulation.ibismodel
        componentRef=".U1"
        ibisModelUrl="models/chip.ibs"
        ibisComponentName="DRIVER"
        ibisPinNameToPortLabel={{ "1": "DQ" }}
        {...legacyAssetProp}
      />
    </board>,
  )
  await circuit.renderUntilSettled()

  expect(
    circuit.db.source_failed_to_create_component_error.list(),
  ).toHaveLength(2)
  expect(circuit.db.simulation_ibis_model.list()).toHaveLength(0)
})
