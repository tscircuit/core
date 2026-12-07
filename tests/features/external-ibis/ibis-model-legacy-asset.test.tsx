import { expect, test } from "bun:test"
import { simulation } from "lib/namespaced-elements"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("IBIS declarations preserve explicit assets during the transition", async () => {
  const { circuit } = getTestFixture()
  const asset = {
    project_relative_path: "models/chip.ibs",
    url: "https://example.com/chip.ibs",
    mimetype: "text/plain",
  }

  circuit.add(
    <board routingDisabled>
      <chip name="U1" footprint="soic4" pinLabels={{ pin1: "DQ" }} />
      <simulation.ibismodel
        componentRef=".U1"
        ibisModelAsset={asset}
        ibisComponentName="DRIVER"
        ibisPinNameToPortLabel={{ "1": "DQ" }}
      />
    </board>,
  )
  await circuit.renderUntilSettled()

  expect(circuit.db.simulation_ibis_model.list()[0]?.ibis_model_asset).toEqual(
    asset,
  )
})
