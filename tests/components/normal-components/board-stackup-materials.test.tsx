import { expect, test } from "bun:test"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("board material values augment a JLC stackup without changing other boards", () => {
  for (const maskThicknessMm of [undefined, 0]) {
    const { circuit } = getTestFixture()
    circuit.add(
      <board
        width={20}
        height={20}
        layers={4}
        fabricatorPreset="jlcpcb_standard"
        pcbStackupMaterials={{
          copperRoughnessRmsUm: 1.5,
          permittivityFrequencyHz: "1GHz",
          laminateLossTangent: 0.02,
          maskLossTangent: 0,
          maskThicknessMm,
        }}
      />,
    )
    circuit.render()
    const [stack] = circuit.db.pcb_stackup.list()
    expect(stack.layers).toHaveLength(9)
    expect(stack.layers[1]).toMatchObject({
      electrical_conductivity_s_per_m: 58e6,
      rms_surface_roughness: 0.0015,
    })
    expect(stack.layers[2]).toMatchObject({
      dielectric_properties_frequency_hz: 1e9,
      loss_tangent: 0.02,
    })
    expect(stack.layers[0]).toEqual(stack.layers.at(-1))
    if (maskThicknessMm === 0)
      expect(stack.layers[0]).toEqual({
        layer_type: "soldermask",
        thickness: 0,
      })
    else
      expect(stack.layers[0]).toMatchObject({
        thickness: 0.6 * 0.0254,
        relative_permittivity: 3.8,
        loss_tangent: 0,
        dielectric_properties_frequency_hz: 1e9,
      })
  }
})
