import { expect, test } from "bun:test"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("pin1_location falls back to pin1location(...) when the pads cannot tell", async () => {
  const { circuit } = getTestFixture()

  circuit.add(
    <board width="20mm" height="17mm" routingDisabled>
      <potentiometer
        name="RV1"
        maxResistance="10k"
        footprint="potentiometer_pin1location(bottomside,left)"
      />
      <pcbnotetext
        text="pin 2 is diagonal to pin 1: the pads fit two mirrored locations"
        pcbY={7}
        fontSize={0.6}
      />
      <pcbnotetext
        text="pin1_location = bottomside_left, from the footprint string"
        pcbY={-7}
        fontSize={0.6}
      />
    </board>,
  )
  await circuit.renderUntilSettled()

  expect(circuit.db.pcb_component.list()[0]!.pin1_location).toBe(
    "bottomside_left",
  )

  expect(circuit).toMatchPcbSnapshot(import.meta.path)
})
