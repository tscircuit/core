import { expect, test } from "bun:test"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("uncircled NPN and PNP transistors render in all four directions", () => {
  const { circuit } = getTestFixture()
  const rotations = [0, 90, 180, 270] as const

  circuit.add(
    <board>
      {rotations.map((rotation, column) => (
        <transistor
          key={rotation}
          name={`NPN${column + 1}`}
          type="npn"
          symbolName="npn_bipolar_transistor_uncircled"
          schRotation={rotation}
          schX={column * 2.5}
          schY={2}
        />
      ))}
      {rotations.map((rotation, column) => (
        <transistor
          key={rotation}
          name={`PNP${column + 1}`}
          type="pnp"
          symbolName="pnp_bipolar_transistor_uncircled"
          schRotation={rotation}
          schX={column * 2.5}
          schY={0}
        />
      ))}
    </board>,
  )
  circuit.render()

  expect(
    circuit.db.schematic_component.list().map((c) => c.symbol_name),
  ).toEqual([
    "npn_bipolar_transistor_uncircled_right",
    "npn_bipolar_transistor_uncircled_up",
    "npn_bipolar_transistor_uncircled_left",
    "npn_bipolar_transistor_uncircled_down",
    "pnp_bipolar_transistor_uncircled_right",
    "pnp_bipolar_transistor_uncircled_up",
    "pnp_bipolar_transistor_uncircled_left",
    "pnp_bipolar_transistor_uncircled_down",
  ])
  expect(circuit).toMatchSchematicSnapshot(import.meta.path, {})
})
