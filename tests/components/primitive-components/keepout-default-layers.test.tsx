import { expect, test } from "bun:test"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("a keepout around a slot also blocks bottom routing by default", async () => {
  const { circuit } = getTestFixture()
  circuit.add(
    <board width={20} height={10} schematicDisabled>
      <cutout shape="rect" width={8} height={1.2} />
      <keepout shape="rect" width={8.7} height={1.9} />
      <resistor
        name="R1"
        resistance="1k"
        footprint="0402"
        layer="bottom"
        pcbX={-8}
      />
      <resistor
        name="R2"
        resistance="1k"
        footprint="0402"
        layer="bottom"
        pcbX={8}
      />
      <trace from=".R1 .pin2" to=".R2 .pin1" />
      <pcbnotetext
        text="Bottom trace clears the slot keepout"
        pcbY={3}
        fontSize={0.5}
      />
    </board>,
  )
  await circuit.renderUntilSettled()

  expect(circuit.db.pcb_keepout.list()[0]?.layers).toEqual(["top", "bottom"])
  expect(circuit.db.pcb_trace.list()).toHaveLength(1)
  await expect(circuit).toMatchPcbSnapshot(import.meta.path, {
    layer: "bottom",
  })
})
