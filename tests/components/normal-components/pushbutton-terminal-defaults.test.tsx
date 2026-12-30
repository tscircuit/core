import { expect, test } from "bun:test"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("four pads alone do not imply through-hole pushbutton connections", () => {
  const { circuit } = getTestFixture()
  circuit.add(
    <board routingDisabled>
      <pushbutton name="SW1" footprint="pinrow4" pcbX={-18} schX={-6} />
      <pushbutton name="SW2" footprint="smdpushbutton4" pcbX={-6} schX={-2} />
      <pushbutton
        name="SW3"
        footprint="pushbutton"
        internallyConnectedPins={[]}
        pcbX={6}
        schX={2}
      />
      <pushbutton name="SW4" schX={6} pcbX={18} />
    </board>,
  )
  circuit.render()
  expect(circuit.db.source_component.list().map((part) => part.name)).toEqual([
    "SW1",
    "SW2",
    "SW3",
    "SW4",
  ])
  expect(circuit.db.source_component_internal_connection.list()).toEqual([])
})
