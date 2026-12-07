import { expect, test } from "bun:test"
import { SimulationIbisModel } from "lib/components/primitive-components/SimulationIbisModel"
import { simulation } from "lib/namespaced-elements"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

const legacyAssetProp = {
  ibisModelAsset: {
    project_relative_path: "models/chip.ibs",
    url: "models/chip.ibs",
    mimetype: "text/plain",
  },
}

const modelProps = {
  componentRef: ".U1",
  ibisComponentName: "DRIVER",
  ibisPinNameToPortLabel: { "1": "DQ" },
}

test("IBIS models reject remote paths and legacy asset props", async () => {
  const { circuit } = getTestFixture()
  circuit.add(
    <board routingDisabled>
      <chip name="U1" footprint="soic4" pinLabels={{ pin1: "DQ" }} />
      <simulation.ibismodel
        {...modelProps}
        ibisModelUrl="https://example.com/chip.ibs"
      />
      {
        // @ts-expect-error Reproduce TSX written for the legacy API.
        <simulation.ibismodel {...modelProps} {...legacyAssetProp} />
      }
    </board>,
  )
  await circuit.renderUntilSettled()

  expect(
    circuit.db.source_failed_to_create_component_error.list(),
  ).toHaveLength(2)
  expect(circuit.db.simulation_ibis_model.list()).toHaveLength(0)
})

test("Core explains a legacy IBIS model parsed by an older Props release", () => {
  const declaration = new SimulationIbisModel({
    ...modelProps,
    ibisModelUrl: "models/chip.ibs",
  })
  // An older Props release can parse an asset-only declaration.
  Reflect.deleteProperty(declaration._parsedProps, "ibisModelUrl")
  Object.assign(declaration._parsedProps, legacyAssetProp)

  expect(() => declaration.doInitialSimulationRender()).toThrow(
    'IBIS model for ".U1" requires ibisModelUrl. Use a matching version of @tscircuit/props',
  )
})
