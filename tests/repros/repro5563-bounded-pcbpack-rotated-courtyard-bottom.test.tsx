import { expect, test } from "bun:test"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("bounded pcbPack group rotates outside bottom-layer courtyards before building obstacles", async () => {
  const { circuit } = getTestFixture()

  circuit.add(
    <board width="40mm" height="30mm" routingDisabled>
      <pcbnotetext
        text="Bottom rotated outside courtyards: U1(90deg) protrudes in, U2(270deg) clears group"
        pcbX={0}
        pcbY={12}
        fontSize="1.1mm"
      />
      <chip
        name="U1"
        pcbX={0}
        pcbY={4.5}
        pcbRotation={90}
        layer="bottom"
        footprint={
          <footprint>
            <smtpad
              shape="rect"
              pcbX={-4}
              pcbY={0}
              width="1mm"
              height="1mm"
              portHints={["pin1"]}
            />
            <smtpad
              shape="rect"
              pcbX={4}
              pcbY={0}
              width="1mm"
              height="1mm"
              portHints={["pin2"]}
            />
            <courtyardrect pcbX={0} pcbY={0} width="10mm" height="2mm" />
          </footprint>
        }
      />
      <chip
        name="U2"
        pcbX={9}
        pcbY={0}
        pcbRotation={270}
        layer="bottom"
        footprint={
          <footprint>
            <smtpad
              shape="rect"
              pcbX={-4}
              pcbY={0}
              width="1mm"
              height="1mm"
              portHints={["pin1"]}
            />
            <smtpad
              shape="rect"
              pcbX={4}
              pcbY={0}
              width="1mm"
              height="1mm"
              portHints={["pin2"]}
            />
            <courtyardrect pcbX={0} pcbY={0} width="10mm" height="2mm" />
          </footprint>
        }
      />
      <group name="G" pcbPack pcbX={0} pcbY={0} width="14mm" height="8mm">
        <resistor name="R1" resistance="1k" footprint="0603" layer="bottom" />
        <resistor name="R2" resistance="1k" footprint="0603" layer="bottom" />
        <resistor name="R3" resistance="1k" footprint="0603" layer="bottom" />
        <resistor name="R4" resistance="1k" footprint="0603" layer="bottom" />
        <resistor name="R5" resistance="1k" footprint="0603" layer="bottom" />
        <resistor name="R6" resistance="1k" footprint="0603" layer="bottom" />
      </group>
    </board>,
  )

  await circuit.renderUntilSettled()

  const errors = circuit
    .getCircuitJson()
    .filter((element) => element.type.endsWith("_error"))

  expect(errors).toEqual([])
  expect(circuit).toMatchPcbSnapshot(import.meta.path, {
    showCourtyards: true,
  })
})
