import { expect, test } from "bun:test"
import { mat4, vec3 } from "gl-matrix"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("packed JSX and object CAD models follow their footprint pads", () => {
  const { circuit } = getTestFixture()
  const offset = { x: 90, y: 0, z: 0 }
  circuit.add(
    <board pcbPack gap={1} routingDisabled>
      <resistor
        name="R0"
        resistance="1k"
        footprint="0603"
        cadModel={
          <cadmodel
            modelUrl="https://example.com/model.step"
            rotationOffset={offset}
          />
        }
      />
      <resistor
        name="R1"
        resistance="1k"
        footprint="0603"
        connections={{ pin1: "R0.pin1" }}
        cadModel={{
          stepUrl: "https://example.com/model.step",
          rotationOffset: offset,
        }}
      />
      <resistor
        name="R2"
        resistance="1k"
        footprint="0603"
        connections={{ pin1: "R1.pin1" }}
        cadModel={
          <cadmodel
            modelUrl="https://example.com/model.step"
            rotationOffset={offset}
          />
        }
      />
      <resistor
        name="R3"
        resistance="1k"
        footprint="0603"
        connections={{ pin1: "R2.pin1" }}
        cadModel={{
          stepUrl: "https://example.com/model.step",
          rotationOffset: offset,
        }}
      />
      <resistor
        name="R4"
        resistance="1k"
        footprint="0603"
        connections={{ pin1: "R3.pin1" }}
        cadModel={
          <cadmodel
            modelUrl="https://example.com/model.step"
            rotationOffset={offset}
          />
        }
      />
    </board>,
  )
  circuit.render()
  let rotated = 0
  for (const pcb of circuit.db.pcb_component.list()) {
    expect(pcb.position_mode).toBe("packed")
    const cad = circuit.db.cad_component.getWhere({
      pcb_component_id: pcb.pcb_component_id,
    })!
    const rotation = cad.rotation!
    const matrix = mat4.create()
    mat4.rotateX(matrix, matrix, (rotation.x * Math.PI) / 180)
    mat4.rotateY(matrix, matrix, (rotation.y * Math.PI) / 180)
    mat4.rotateZ(matrix, matrix, (rotation.z * Math.PI) / 180)
    const direction = vec3.transformMat4(vec3.create(), [1, 0, 0], matrix)
    const pads = circuit.db.pcb_smtpad.list({
      pcb_component_id: pcb.pcb_component_id,
    })
    const p1 = pads.find((pad) => pad.port_hints?.includes("1"))!
    const p2 = pads.find((pad) => pad.port_hints?.includes("2"))!
    if (p1.shape === "polygon" || p2.shape === "polygon")
      throw new Error("Expected positioned pads")
    const dx = p2.x - p1.x
    const dy = p2.y - p1.y
    const length = Math.hypot(dx, dy)
    // 0603 pin2 is to the right of pin1 in the local footprint.
    expect(direction[0]).toBeCloseTo(dx / length, 5)
    expect(direction[1]).toBeCloseTo(dy / length, 5)
    if (Math.abs(dy) > 0.01) rotated++
  }
  expect(rotated).toBeGreaterThan(0)
})
