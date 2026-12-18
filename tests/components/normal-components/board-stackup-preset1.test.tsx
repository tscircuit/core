import { expect, test } from "bun:test"
import { pcb_stackup } from "circuit-json"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("jlcpcb_economy resolves the sourced JLC04161H-3313 construction", async () => {
  const { circuit } = getTestFixture()
  circuit.add(
    <board
      width={20}
      height={20}
      layers={4}
      thickness="1.6mm"
      fabricatorPreset="jlcpcb_economy"
    />,
  )
  await circuit.renderUntilSettled()
  const stackups = circuit.db.pcb_stackup.list()
  expect(stackups).toHaveLength(1)
  const stackup = stackups[0]!
  expect(pcb_stackup.parse(stackup)).toEqual(stackup)
  expect(stackup.pcb_board_id).toBe(
    circuit.db.pcb_board.list()[0]!.pcb_board_id,
  )
  expect(stackup.layers).toEqual([
    {
      layer_type: "soldermask",
      thickness: 0.01524,
      relative_permittivity: 3.8,
      dielectric_characteristics: [{ frequency_hz: 1e9, loss_tangent: 0.025 }],
    },
    {
      layer_type: "copper",
      layer: "top",
      thickness: 0.035,
      electrical_conductivity_s_per_m: 5.8e7,
      rms_surface_roughness: 0.0014,
    },
    {
      layer_type: "dielectric",
      dielectric_type: "prepreg",
      material_name: "3313 RC57%",
      thickness: 0.0994,
      relative_permittivity: 4.1,
      loss_tangent: 0.015,
      dielectric_characteristics: [
        { frequency_hz: 1e9, relative_permittivity: 4.1, loss_tangent: 0.015 },
      ],
    },
    {
      layer_type: "copper",
      layer: "inner1",
      thickness: 0.0152,
      electrical_conductivity_s_per_m: 5.8e7,
      rms_surface_roughness: 0.0014,
    },
    {
      layer_type: "dielectric",
      dielectric_type: "core",
      material_name: "NP-155F core",
      thickness: 1.265,
      relative_permittivity: 4.42,
      loss_tangent: 0.015,
      dielectric_characteristics: [
        { frequency_hz: 1e9, relative_permittivity: 4.42, loss_tangent: 0.015 },
      ],
    },
    {
      layer_type: "copper",
      layer: "inner2",
      thickness: 0.0152,
      electrical_conductivity_s_per_m: 5.8e7,
      rms_surface_roughness: 0.0014,
    },
    {
      layer_type: "dielectric",
      dielectric_type: "prepreg",
      material_name: "3313 RC57%",
      thickness: 0.0994,
      relative_permittivity: 4.1,
      loss_tangent: 0.015,
      dielectric_characteristics: [
        { frequency_hz: 1e9, relative_permittivity: 4.1, loss_tangent: 0.015 },
      ],
    },
    {
      layer_type: "copper",
      layer: "bottom",
      thickness: 0.035,
      electrical_conductivity_s_per_m: 5.8e7,
      rms_surface_roughness: 0.0014,
    },
    {
      layer_type: "soldermask",
      thickness: 0.01524,
      relative_permittivity: 3.8,
      dielectric_characteristics: [{ frequency_hz: 1e9, loss_tangent: 0.025 }],
    },
  ])
  expect(
    stackup.layers.reduce((sum, layer) => sum + (layer.thickness ?? 0), 0),
  ).toBeCloseTo(1.5642 + 2 * 0.01524, 6)
  expect(circuit.db.pcb_placement_error.list()).toHaveLength(0)
})
