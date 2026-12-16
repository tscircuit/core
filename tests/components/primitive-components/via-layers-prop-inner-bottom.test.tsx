import { expect, it } from "bun:test"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

it("honors the layers prop ordering for an inner-to-bottom via", () => {
  const { circuit } = getTestFixture()

  circuit.add(
    <board width="10mm" height="10mm" layers={4}>
      <via name="V1" pcbX="0mm" pcbY="0mm" layers={["bottom", "inner2"]} />
      <pcbnotetext
        pcbX="0mm"
        pcbY="-3mm"
        text="via layers bottom to inner2 on a 4-layer board"
        fontSize={0.4}
      />
    </board>,
  )

  circuit.render()

  const [pcbVia] = circuit.db.pcb_via.list()
  expect(pcbVia.layers).toEqual(["bottom", "inner2"])
  expect(pcbVia.from_layer).toBe("bottom")
  expect(pcbVia.to_layer).toBe("inner2")
  expect(pcbVia.pcb_port_ids).toHaveLength(2)
  expect(circuit.selectOne(".V1 > .bottom")).not.toBeNull()
  expect(circuit.selectOne(".V1 > .inner2")).not.toBeNull()
  expect(circuit.selectOne(".V1 > .top")).toBeNull()
  expect(circuit.selectOne(".V1 > .inner1")).toBeNull()
})
