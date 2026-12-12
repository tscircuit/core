import { expect, test } from "bun:test"
import { getComponentBodyFaceExtent } from "@tscircuit/create-fdm-enclosure"
import { getComponentBody } from "lib/components/primitive-components/EnclosureCutoutAperture/get-component-body"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("enclosure projects the composed CAD model box onto board axes", () => {
  const { circuit } = getTestFixture()
  circuit.add(
    <board width={60} height={60} routingDisabled>
      <resistor
        name="R1"
        resistance={1000}
        footprint="0402"
        pcbRotation={90}
        cadModel={
          <cadmodel
            modelUrl="https://example.com/model.step"
            rotationOffset={{ x: 90, y: 0, z: 0 }}
            size={{ x: 10, y: 2, z: 2 }}
          />
        }
      />
    </board>,
  )
  circuit.render()
  const body = getComponentBody({
    pcbComponent: circuit.db.pcb_component.list()[0],
    cadComponent: circuit.db.cad_component.list()[0],
    boardSurfaceZ: 0,
  })
  expect(getComponentBodyFaceExtent({ body, face: "x_pos" })).toBeCloseTo(2, 5)
  expect(getComponentBodyFaceExtent({ body, face: "y_pos" })).toBeCloseTo(10, 5)
})
