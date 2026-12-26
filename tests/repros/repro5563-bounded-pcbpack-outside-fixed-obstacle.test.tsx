import { expect, test } from "bun:test"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("bounded pcbPack group avoids fixed component outside the group", async () => {
  const { circuit } = getTestFixture()

  circuit.add(
    <board width="60mm" height="40mm" routingDisabled>
      <pcbnotetext
        text="Bounded pcbPack group avoids outside fixed U1"
        pcbX={0}
        pcbY={16}
        fontSize="1.5mm"
      />
      <chip name="U1" footprint="soic8" pcbX={0} pcbY={0} />
      <group name="G" pcbPack pcbX={0} pcbY={0} width="30mm" height="14mm">
        <resistor name="R1" resistance="1k" footprint="0603" />
        <resistor name="R2" resistance="1k" footprint="0603" />
        <resistor name="R3" resistance="1k" footprint="0603" />
        <resistor name="R4" resistance="1k" footprint="0603" />
        <resistor name="R5" resistance="1k" footprint="0603" />
        <resistor name="R6" resistance="1k" footprint="0603" />
      </group>
    </board>,
  )

  await circuit.renderUntilSettled()

  const errors = circuit
    .getCircuitJson()
    .filter((element) => element.type.endsWith("_error"))

  expect(errors).toEqual([])
  expect(circuit).toMatchPcbSnapshot(import.meta.path)
})
