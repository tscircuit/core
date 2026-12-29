import { expect, test } from "bun:test"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("selects TVS schematic symbols for both variant='tvs' and boolean tvs prop across rotations and compact sizes", () => {
  const { circuit } = getTestFixture()

  circuit.add(
    <board width={24} height={16}>
      <diode name="D_STANDARD" schX={-6} schY={3} variant="standard" />
      <diode name="D_VARIANT" schX={-2} schY={3} variant="tvs" />
      <diode name="D_FLAG" schX={2} schY={3} tvs />
      <diode name="D_ZENER" schX={6} schY={3} variant="zener" />
      <diode name="D_TVS_UP" schX={-6} schY={0} tvs schRotation={90} />
      <diode
        name="D_TVS_LEFT"
        schX={-2}
        schY={0}
        variant="tvs"
        schRotation={180}
      />
      <diode name="D_TVS_DOWN" schX={2} schY={0} tvs schRotation={270} />
      <diode name="D_TVS_SM" schX={6} schY={0} tvs schSize="sm" />
      <diode name="D_TVS_XS" schX={-6} schY={-3} variant="tvs" schSize="xs" />
      <diode name="D_TVS_EXPLICIT" schX={-2} schY={-3} tvs symbolName="diac" />
    </board>,
  )

  circuit.render()

  const symbolByName = Object.fromEntries(
    circuit.db.source_component.list().map((sourceComponent) => {
      const schematicComponent = circuit.db.schematic_component
        .list()
        .find(
          (component) =>
            component.source_component_id ===
            sourceComponent.source_component_id,
        )
      return [sourceComponent.name, schematicComponent?.symbol_name]
    }),
  )

  expect(symbolByName).toEqual({
    D_STANDARD: "diode_right",
    D_VARIANT: "avalanche_diode_right",
    D_FLAG: "avalanche_diode_right",
    D_ZENER: "zener_diode_right",
    D_TVS_UP: "avalanche_diode_up",
    D_TVS_LEFT: "avalanche_diode_left",
    D_TVS_DOWN: "avalanche_diode_down",
    D_TVS_SM: "avalanche_diode_sm_right",
    D_TVS_XS: "avalanche_diode_xs_right",
    D_TVS_EXPLICIT: "diac_right",
  })
})
