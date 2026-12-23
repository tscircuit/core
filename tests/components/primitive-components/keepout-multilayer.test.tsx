import { expect, test } from "bun:test"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("keepouts inherit inner layers unless layer or layers is set", () => {
  const { circuit } = getTestFixture()
  circuit.add(
    <board width={20} height={10} layers={4}>
      <group subcircuit>
        <keepout shape="circle" radius={1} pcbX={-5} />
        <keepout shape="circle" radius={1} layer="top" />
        <keepout
          shape="rect"
          width={2}
          height={2}
          pcbX={5}
          layers={["inner2", "bottom"]}
        />
      </group>
    </board>,
  )
  circuit.render()

  expect(
    circuit.db.pcb_keepout.list().map((keepout) => keepout.layers),
  ).toEqual([
    ["top", "inner1", "inner2", "bottom"],
    ["top"],
    ["inner2", "bottom"],
  ])
})
