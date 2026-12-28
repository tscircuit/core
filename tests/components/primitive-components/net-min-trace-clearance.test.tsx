import { expect, test } from "bun:test"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("Net preserves minTraceClearance on source_net including zero and omits when unset", async () => {
  const { circuit } = getTestFixture()

  circuit.add(
    <board width="20mm" height="10mm" routingDisabled>
      <net name="HV" minTraceClearance="0.25mm" />
      <net name="RF" minTraceClearance="10mil" />
      <net name="ZERO" minTraceClearance={0} />
      <net name="DEFAULT" />
    </board>,
  )

  await circuit.renderUntilSettled()

  const netsByName = new Map(
    circuit.db.source_net.list().map((net) => [net.name, net]),
  )

  expect(netsByName.get("HV")?.min_trace_clearance).toBeCloseTo(0.25, 6)
  expect(netsByName.get("RF")?.min_trace_clearance).toBeCloseTo(0.254, 6)
  expect(netsByName.get("ZERO")?.min_trace_clearance).toBe(0)
  expect(netsByName.get("DEFAULT")?.min_trace_clearance).toBeUndefined()
  expect("min_trace_clearance" in netsByName.get("DEFAULT")!).toBe(false)
})
