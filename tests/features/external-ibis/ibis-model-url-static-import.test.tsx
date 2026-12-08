import { expect, test } from "bun:test"
import { simulation } from "lib/namespaced-elements"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("Static-import IBIS paths become project-relative assets", async () => {
  const { circuit } = getTestFixture()
  circuit.add(
    <board routingDisabled>
      <chip name="U1" footprint="soic4" pinLabels={{ pin1: "DQ" }} />
      <simulation.ibismodel
        componentRef=".U1"
        ibisModelUrl="/models/chip.ibs"
        ibisComponentName="DRIVER"
        ibisPinNameToPortLabel={{ "1": "DQ" }}
      />
    </board>,
  )
  await circuit.renderUntilSettled()

  expect(circuit.db.simulation_ibis_model.list()[0].ibis_model_asset).toEqual({
    project_relative_path: "models/chip.ibs",
    url: "models/chip.ibs",
    mimetype: "text/plain",
  })
})

test("IBIS paths cannot leave the project", async () => {
  const { circuit } = getTestFixture()
  circuit.add(
    <board routingDisabled>
      <chip name="U1" footprint="soic4" pinLabels={{ pin1: "DQ" }} />
      <simulation.ibismodel
        componentRef=".U1"
        ibisModelUrl="../outside/chip.ibs"
        ibisComponentName="DRIVER"
        ibisPinNameToPortLabel={{ "1": "DQ" }}
      />
    </board>,
  )

  await expect(circuit.renderUntilSettled()).rejects.toThrow(
    'IBIS model for ".U1" requires a project-relative ibisModelUrl.',
  )
})
