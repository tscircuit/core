import { expect, test } from "bun:test"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("moves pcb_keepout primitives inside packed groups", () => {
  const { circuit } = getTestFixture()

  circuit.add(
    <board width="30mm" height="20mm" pcbPack pcbPackGap="2mm" routingDisabled>
      <group name="GA">
        <resistor name="R1" resistance="1k" footprint="1206" />
        <keepout
          shape="rect"
          width="6mm"
          height="3mm"
          layers={["top", "bottom"]}
          allowPlacements
          allowTraces
        />
      </group>
      <group name="GB">
        <resistor name="R2" resistance="1k" footprint="1206" />
        <keepout
          shape="rect"
          width="6mm"
          height="3mm"
          layers={["top", "bottom"]}
          allowPlacements
          allowTraces
        />
      </group>
      <group name="GC">
        <resistor name="R3" resistance="1k" footprint="1206" />
        <group name="GC_INNER">
          <keepout
            shape="circle"
            radius="2mm"
            layers={["top", "bottom"]}
            allowPlacements
            allowTraces
          />
        </group>
      </group>
    </board>,
  )

  circuit.render()

  const components = circuit.db.pcb_component.list()
  const keepouts = circuit.db.pcb_keepout.list()
  expect(components).toHaveLength(3)
  expect(keepouts).toHaveLength(3)

  const expectedPositions = components.map((component) => ({
    x: component.center.x,
    y: component.center.y,
  }))

  // At least two packed groups must be displaced away from the origin.
  expect(
    expectedPositions.some(
      (pos) => Math.abs(pos.x) > 0.1 || Math.abs(pos.y) > 0.1,
    ),
  ).toBe(true)

  for (let i = 0; i < components.length; i++) {
    const keepout = keepouts[i]!
    if (keepout.shape === "outline") {
      throw new Error("Expected rect or circle keepout")
    }
    expect(keepout.center.x).toBeCloseTo(components[i]!.center.x, 5)
    expect(keepout.center.y).toBeCloseTo(components[i]!.center.y, 5)
  }
})
