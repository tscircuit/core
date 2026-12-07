import { expect, test } from "bun:test"
import { simulation } from "lib/namespaced-elements"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("IBIS model URLs emit a project-relative Circuit JSON asset", async () => {
  const { circuit } = getTestFixture()
  circuit.add(
    <board routingDisabled>
      <chip name="U1" footprint="soic4" pinLabels={{ pin1: "DQ" }} />
      <simulation.ibismodel
        componentRef=".U1"
        ibisModelUrl="./models/chip.ibs"
        ibisComponentName="DRIVER"
        ibisPinNameToPortLabel={{ "1": "DQ" }}
      />
    </board>,
  )
  await circuit.renderUntilSettled()

  expect(circuit.db.simulation_ibis_model.list()).toMatchObject([
    {
      ibis_model_asset: {
        project_relative_path: "models/chip.ibs",
        url: "./models/chip.ibs",
        mimetype: "text/plain",
      },
    },
  ])
})
