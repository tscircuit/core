import { expect, it } from "bun:test"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

it("honors the layers prop for a partial-span via", () => {
  const { circuit } = getTestFixture()

  circuit.add(
    <board width="10mm" height="10mm" layers={4}>
      <via name="V1" pcbX="0mm" pcbY="0mm" layers={["top", "inner1"]} />
      <pcbnotetext
        pcbX="0mm"
        pcbY="-3mm"
        text="via layers top to inner1 on a 4-layer board"
        fontSize={0.4}
      />
    </board>,
  )

  circuit.render()

  const [pcbVia] = circuit.db.pcb_via.list()
  expect(pcbVia.layers).toEqual(["top", "inner1"])
  expect(pcbVia.from_layer).toBe("top")
  expect(pcbVia.to_layer).toBe("inner1")
  expect(pcbVia.pcb_port_ids).toHaveLength(2)
  expect(circuit.selectOne(".V1 > .top")).not.toBeNull()
  expect(circuit.selectOne(".V1 > .inner1")).not.toBeNull()
  expect(circuit.selectOne(".V1 > .inner2")).toBeNull()
  expect(circuit.selectOne(".V1 > .bottom")).toBeNull()
  expect(circuit).toMatchPcbSnapshot(import.meta.path)
})
