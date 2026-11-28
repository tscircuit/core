import { expect, it } from "bun:test"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

it("pcb_via legacy endpoints stay inside the span when only fromLayer is set", () => {
  const { project } = getTestFixture()

  project.add(
    <board width="10mm" height="10mm" layers={4}>
      <via pcbX="0mm" pcbY="0mm" fromLayer="inner1" />
    </board>,
  )

  project.render()

  const [pcbVia] = project.db.pcb_via.list()
  expect(pcbVia.layers).toEqual(["inner1", "inner2", "bottom"])
  expect(pcbVia.from_layer).toBe("inner1")
  expect(pcbVia.to_layer).toBe("bottom")
})

it("pcb_via legacy endpoints stay inside the span when only toLayer is set", () => {
  const { project } = getTestFixture()

  project.add(
    <board width="10mm" height="10mm" layers={4}>
      <via pcbX="0mm" pcbY="0mm" toLayer="inner1" />
    </board>,
  )

  project.render()

  const [pcbVia] = project.db.pcb_via.list()
  expect(pcbVia.layers).toEqual(["top", "inner1"])
  expect(pcbVia.from_layer).toBe("top")
  expect(pcbVia.to_layer).toBe("inner1")
})
