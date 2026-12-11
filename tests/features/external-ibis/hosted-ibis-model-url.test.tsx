import { expect, test } from "bun:test"
import { simulation } from "lib/namespaced-elements"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("Hosted IBIS model URLs emit hosted Circuit JSON assets", async () => {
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
  await circuit.renderUntilSettled()

  expect(
    circuit.db.simulation_ibis_model.list().map((m) => m.ibis_model_asset),
  ).toEqual([{ url: "https://example.com/chip.ibs", mimetype: "text/plain" }])
})
