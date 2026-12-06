import { expect, test } from "bun:test"
import { createAutoroutingPhaseIoStack } from "tests/fixtures/create-autorouting-phase-io-stack"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("a member length window does not allocate its fanout twice", async () => {
  const { circuit } = getTestFixture()
  const routingPhases = createAutoroutingPhaseIoStack(circuit)
  circuit.add(
    <board width={24} height={16} layers={4} schematicDisabled>
      <fanout name="F1" pcbX={-5} padding={1}>
        <chip name="U1" footprint="bga16_grid4x4_p1mm" />
      </fanout>
      <fanout name="F2" pcbX={5} padding={1}>
        <chip name="U2" footprint="bga16_grid4x4_p1mm" />
      </fanout>
      <trace name="D0" from="U1.pin6" to="U2.pin6" />
      <trace name="D1" from="U1.pin7" to="U2.pin7" />
      <bus name="DATA" connections={["D0", "D1"]} />
      <bus name="D0_WINDOW" connections={["D0"]} minLength={8} maxLength={14} />
      <pcbnotetext
        text="DATA fanout + D0 length window: allocate each signal once"
        pcbY={5}
        fontSize={0.4}
      />
    </board>,
  )
  await circuit.renderUntilSettled()
  expect(circuit.db.pcb_autorouting_error.list()).toEqual([])
  expect(circuit.db.pcb_trace.list().length).toBeGreaterThanOrEqual(4)
  const memberWindow = circuit.db.source_bus.getWhere({ name: "D0_WINDOW" })!
  expect(memberWindow.min_length).toBe(8)
  expect(memberWindow.max_length).toBe(14)
  expect(routingPhases.at(-1)?.startSimpleRouteJson?.buses).toContainEqual(
    expect.objectContaining({
      busId: "D0_WINDOW",
      minLength: 8,
      maxLength: 14,
    }),
  )
  await expect(circuit.db.toArray()).toMatchPcbSnapshot(import.meta.path, {
    backgroundColor: "white",
    showPcbGroups: true,
  })
})
