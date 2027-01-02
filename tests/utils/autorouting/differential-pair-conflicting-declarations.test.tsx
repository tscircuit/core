import { expect, test } from "bun:test"
import { getTestFixture } from "tests/fixtures/get-test-fixture"
test("rejects conflicting declarations of the same pair", () => {
  const { circuit } = getTestFixture()
  circuit.add(
    <board width={24} height={14} routingDisabled schematicDisabled>
      <chip name="U1" footprint="soic8" pcbX={-6} />
      <chip name="U2" footprint="soic8" pcbX={6} />
      <trace name="P" from="U1.pin1" to="U2.pin1" />
      <trace name="N" from="U1.pin2" to="U2.pin2" />
      <differentialpair
        positiveConnection="U1.pin1"
        negativeConnection="U1.pin2"
        pcbTraceGap="0.22mm"
      />
      <differentialpair
        positiveConnection="U2.pin1"
        negativeConnection="U2.pin2"
        pcbTraceGap="0.3mm"
      />
    </board>,
  )
  expect(() => circuit.render()).toThrow(/pcbTraceGap/)
})
