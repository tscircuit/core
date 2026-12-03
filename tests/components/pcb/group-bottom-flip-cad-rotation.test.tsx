import { expect, test } from "bun:test"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

const normalize = (angle: number) => ((Math.round(angle) % 360) + 360) % 360

test.each([0, 30])(
  "group flip gives the same 3D model rotation as an explicit flip (group pcbRotation=%p)",
  (groupRotation) => {
    const { circuit } = getTestFixture()

    circuit.add(
      <board width="60mm" height="30mm" schematicDisabled routingDisabled>
        <group layer="bottom" pcbX={-12} pcbRotation={groupRotation}>
          <chip name="U_G" footprint="soic8" pcbX={0} pcbY={0} />
          <resistor
            name="R_G"
            resistance="1k"
            footprint="0402"
            pcbX={5}
            pcbY={2}
            pcbRotation={45}
          />
          <capacitor
            name="C_G"
            capacitance="1nF"
            footprint="0603"
            layer="bottom"
            pcbX={-4}
            pcbY={-3}
            pcbRotation={180}
          />
        </group>
        <group pcbX={12} pcbRotation={groupRotation}>
          <chip
            name="U_E"
            footprint="soic8"
            layer="bottom"
            pcbX={0}
            pcbY={0}
          />
          <resistor
            name="R_E"
            resistance="1k"
            footprint="0402"
            layer="bottom"
            pcbX={-5}
            pcbY={2}
            pcbRotation={-45}
          />
          <capacitor
            name="C_E"
            capacitance="1nF"
            footprint="0603"
            layer="top"
            pcbX={4}
            pcbY={-3}
            pcbRotation={-180}
          />
        </group>
      </board>,
    )

    circuit.render()

    const cadByName = Object.fromEntries(
      circuit.db.cad_component
        .list()
        .map((cad) => [
          circuit.db.source_component.get(cad.source_component_id)?.name,
          cad,
        ]),
    )

    for (const base of ["U", "R", "C"]) {
      const grouped = cadByName[`${base}_G`]
      const explicit = cadByName[`${base}_E`]
      expect(Math.sign(grouped.position.z)).toBe(Math.sign(explicit.position.z))
      expect(normalize(grouped.rotation!.x)).toBe(
        normalize(explicit.rotation!.x),
      )
      expect(normalize(grouped.rotation!.y)).toBe(
        normalize(explicit.rotation!.y),
      )
      expect(normalize(grouped.rotation!.z)).toBe(
        normalize(explicit.rotation!.z),
      )
    }
  },
)
