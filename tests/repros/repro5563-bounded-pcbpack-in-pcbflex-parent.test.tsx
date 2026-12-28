import { expect, test } from "bun:test"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("bounded pcbPack group inside pcbFlex parent ignores pending sibling placements", async () => {
  const { circuit } = getTestFixture()

  circuit.add(
    <board width="60mm" height="30mm" routingDisabled>
      <pcbnotetext
        text="Bounded pcbPack inside pcbFlex ignores unpositioned sibling U1"
        pcbX={0}
        pcbY={12}
        fontSize="1.2mm"
      />
      <group name="FLEX" pcbFlex pcbFlexGap="4mm">
        <chip
          name="U1"
          footprint={
            <footprint>
              <smtpad
                shape="rect"
                pcbX={-7}
                pcbY={0}
                width="2mm"
                height="2mm"
                portHints={["pin1"]}
              />
              <smtpad
                shape="rect"
                pcbX={7}
                pcbY={0}
                width="2mm"
                height="2mm"
                portHints={["pin2"]}
              />
              <courtyardrect pcbX={0} pcbY={0} width="16mm" height="10mm" />
            </footprint>
          }
        />
        <group name="G" pcbPack width="12mm" height="8mm">
          <resistor name="R1" resistance="1k" footprint="0603" />
          <resistor name="R2" resistance="1k" footprint="0603" />
          <resistor name="R3" resistance="1k" footprint="0603" />
          <resistor name="R4" resistance="1k" footprint="0603" />
        </group>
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
