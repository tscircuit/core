import { expect, test } from "bun:test"
import { mat4, vec3 } from "gl-matrix"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("CAD model local orientation follows PCB placement on both layers", () => {
  for (const layer of ["top", "bottom"] as const) {
    for (const pcbRotation of [0, 90, 180, 270]) {
      const { circuit } = getTestFixture()
      circuit.add(
        <board width={20} height={20} routingDisabled>
          <resistor
            name="R1"
            resistance={1000}
            footprint="0402"
            layer={layer}
            pcbRotation={pcbRotation}
            cadModel={
              <cadmodel
                modelUrl="https://example.com/model.step"
                rotationOffset={{ x: 90, y: 0, z: 0 }}
              />
            }
          />
        </board>,
      )
      circuit.render()
      const rotation = circuit.db.cad_component.list()[0].rotation!
      const transform = mat4.create()
      mat4.rotateX(transform, transform, (rotation.x * Math.PI) / 180)
      mat4.rotateY(transform, transform, (rotation.y * Math.PI) / 180)
      mat4.rotateZ(transform, transform, (rotation.z * Math.PI) / 180)

      // Local Y is the model's up direction after its 90-degree X offset.
      const up = vec3.transformMat4(vec3.create(), [0, 1, 0], transform)
      expect(up[0]).toBeCloseTo(0, 5)
      expect(up[1]).toBeCloseTo(0, 5)
      expect(up[2]).toBeCloseTo(layer === "top" ? 1 : -1, 5)

      // Local X follows the footprint through the Y flip and PCB rotation.
      const along = vec3.transformMat4(vec3.create(), [1, 0, 0], transform)
      const side = layer === "top" ? 1 : -1
      expect(along[0]).toBeCloseTo(
        side * Math.cos((pcbRotation * Math.PI) / 180),
        5,
      )
      expect(along[1]).toBeCloseTo(
        side * Math.sin((pcbRotation * Math.PI) / 180),
        5,
      )
      expect(along[2]).toBeCloseTo(0, 5)
    }
  }
})
