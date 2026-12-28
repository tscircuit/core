import { expect, test } from "bun:test"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("bounded pcbPack group retries tight packing instead of stacking resistors at center", async () => {
  const { circuit } = getTestFixture()

  circuit.add(
    <board width="60mm" height="40mm" routingDisabled>
      <pcbnotetext
        text="10x 0603 packed cleanly inside 18x8mm bounds"
        pcbX={0}
        pcbY={14}
        fontSize="1.5mm"
      />
      <group name="G" pcbPack pcbX={0} pcbY={0} width="18mm" height="8mm">
        <resistor name="R1" resistance="1k" footprint="0603" />
        <resistor name="R2" resistance="1k" footprint="0603" />
        <resistor name="R3" resistance="1k" footprint="0603" />
        <resistor name="R4" resistance="1k" footprint="0603" />
        <resistor name="R5" resistance="1k" footprint="0603" />
        <resistor name="R6" resistance="1k" footprint="0603" />
        <resistor name="R7" resistance="1k" footprint="0603" />
        <resistor name="R8" resistance="1k" footprint="0603" />
        <resistor name="R9" resistance="1k" footprint="0603" />
        <resistor name="R10" resistance="1k" footprint="0603" />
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
