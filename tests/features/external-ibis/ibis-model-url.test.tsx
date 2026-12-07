import { expect, test } from "bun:test"
import { simulation_ibis_model } from "circuit-json"
import { simulation } from "lib/namespaced-elements"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("IBIS model URLs emit local and hosted Circuit JSON assets", async () => {
  const { circuit } = getTestFixture()
  circuit.add(
    <board routingDisabled>
      <chip name="U1" pcbX={-5} footprint="soic4" pinLabels={{ pin1: "DQ" }} />
      <chip name="U2" pcbX={5} footprint="soic4" pinLabels={{ pin1: "DQ" }} />
      <chip name="U3" pcbX={15} footprint="soic4" pinLabels={{ pin1: "DQ" }} />
      <simulation.ibismodel
        componentRef=".U1"
        ibisModelUrl="./models/chip.ibs"
        ibisComponentName="DRIVER"
        ibisPinNameToPortLabel={{ "1": "DQ" }}
      />
      <simulation.ibismodel
        componentRef=".U2"
        ibisModelUrl="models/chip.ibs"
        ibisComponentName="RECEIVER"
        ibisPinNameToPortLabel={{ "1": "DQ" }}
      />
      <simulation.ibismodel
        componentRef=".U3"
        ibisModelUrl="https://example.com/chip.ibs"
        ibisComponentName="RECEIVER"
        ibisPinNameToPortLabel={{ "1": "DQ" }}
      />
    </board>,
  )
  await circuit.renderUntilSettled()

  expect(
    circuit.db.simulation_ibis_model
      .list()
      .map((record) => simulation_ibis_model.parse(record).ibis_model_asset),
  ).toEqual([
    {
      project_relative_path: "models/chip.ibs",
      url: "./models/chip.ibs",
      mimetype: "text/plain",
    },
    {
      project_relative_path: "models/chip.ibs",
      url: "models/chip.ibs",
      mimetype: "text/plain",
    },
    {
      url: "https://example.com/chip.ibs",
      mimetype: "text/plain",
    },
  ])
})
