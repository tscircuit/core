import { expect, test } from "bun:test"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("shifted bounded pcbPack group transforms outside fixed component into group space", async () => {
  const { circuit } = getTestFixture()

  circuit.add(
    <board width="60mm" height="40mm" routingDisabled>
      <pcbnotetext
        text="Shifted bounded pcbPack group at (10, -5) avoids U1"
        pcbX={0}
        pcbY={16}
        fontSize="1.5mm"
      />
      <chip name="U1" footprint="soic8" pcbX={10} pcbY={-5} />
      <group name="G" pcbPack pcbX={10} pcbY={-5} width="30mm" height="14mm">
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
