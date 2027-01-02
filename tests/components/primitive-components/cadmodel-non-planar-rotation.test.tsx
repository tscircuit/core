import { expect, test } from "bun:test"
import { rotateVector } from "@tscircuit/flex-utils"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("composeCadModelRotation preserves upright orientation for non-planar rotationOffset", () => {
  const modelUrl = "https://example.com/y-up-connector.step"
  const basisVectors = [
    { x: 1, y: 0, z: 0 },
    { x: 0, y: 1, z: 0 },
    { x: 0, y: 0, z: 1 },
  ] as const

  for (const layer of ["top", "bottom"] as const) {
    for (const rotationOffset of [
      { x: 90, y: 0, z: 0 },
      { x: 13, y: 24, z: 35 },
    ] as const) {
      for (const pcbRotation of [0, 90, 180, 270, -90] as const) {
        const { circuit } = getTestFixture()
        circuit.add(
          <board width="30mm" height="20mm" routingDisabled>
            <connector
              name="J_CHILD"
              footprint="pinrow2"
              layer={layer}
              pcbRotation={pcbRotation}
              cadModel={
                <cadmodel modelUrl={modelUrl} rotationOffset={rotationOffset} />
              }
            />
            <connector
              name="J_OBJ"
              footprint="pinrow2"
              layer={layer}
              pcbRotation={pcbRotation}
              cadModel={{ stepUrl: modelUrl, rotationOffset }}
            />
          </board>,
        )
        circuit.render()

        const cadComponents = circuit.db.cad_component.list()
        expect(cadComponents).toHaveLength(2)

        for (const cad of cadComponents) {
          expect(cad.rotation).toBeDefined()
          for (const basis of basisVectors) {
            const local = rotateVector(basis, rotationOffset)
            const flipped =
              layer === "bottom"
                ? rotateVector(local, { x: 0, y: 180, z: 0 })
                : local
            const expected = rotateVector(flipped, {
              x: 0,
              y: 0,
              z: pcbRotation,
            })
            const actual = rotateVector(basis, cad.rotation!)

            expect(actual.x).toBeCloseTo(expected.x, 5)
            expect(actual.y).toBeCloseTo(expected.y, 5)
            expect(actual.z).toBeCloseTo(expected.z, 5)
          }
        }
      }
    }
  }
})
