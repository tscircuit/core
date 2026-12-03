import { expect, test } from "bun:test"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

const wire = (x: number, y: number, width: number) =>
  ({ route_type: "wire", x, y, width, layer: "top" }) as const

async function renderSavedBranch(y: number) {
  const { circuit } = getTestFixture()
  circuit.add(
    <board width={14} height={12} schematicDisabled routeRemaining={false}>
      <testpoint name="A" pcbX={-5} footprintVariant="pad" />
      <testpoint name="B" pcbX={5} footprintVariant="pad" />
      <testpoint name="C" pcbY={4} footprintVariant="pad" />
      <trace from="A.1" to="B.1" routingPhaseIndex={0} />
      <trace from="A.1" to="C.1" routingPhaseIndex={0} />
      <autoroutingphase
        phaseIndex={0}
        pcbTracePaths={[
          { connection: "A.1", route: [wire(-5, 0, 1), wire(5, 0, 1)] },
          { connection: "C.1", route: [wire(0, 4, 0.2), wire(0, y, 0.2)] },
        ]}
      />
      <pcbnotetext
        text="A-B width 1 mm     C width 0.2 mm"
        pcbY={-3}
        fontSize={0.5}
      />
      <pcbnotetext text={`C ends at y = ${y} mm`} pcbY={-4} fontSize={0.5} />
    </board>,
  )
  await circuit.renderUntilSettled()

  return circuit
}

test("a saved branch connects on the trace centerline", async () => {
  const circuit = await renderSavedBranch(0)
  expect(circuit.db.pcb_autorouting_error.list()).toEqual([])
  expect(circuit.db.pcb_trace.list()).toHaveLength(2)
})

test("a saved branch connects inside the trace width", async () => {
  const circuit = await renderSavedBranch(0.4)
  expect(circuit.db.pcb_autorouting_error.list()).toEqual([])
  expect(circuit.db.pcb_trace.list()).toHaveLength(2)
})

test("a saved branch connects when only its round end overlaps the trace", async () => {
  // A–B reaches y = 0.5 mm and the round end of C reaches back to y = 0.45 mm.
  const circuit = await renderSavedBranch(0.55)
  expect(circuit.db.pcb_autorouting_error.list()).toEqual([])
  expect(circuit.db.pcb_trace.list()).toHaveLength(2)
  await expect(circuit).toMatchPcbSnapshot(import.meta.path)
})

test("a saved branch with a 0.05 mm copper gap is rejected", async () => {
  const circuit = await renderSavedBranch(0.65)
  expect(circuit.db.pcb_autorouting_error.list()).toMatchObject([
    { message: expect.stringContaining("join saved copper") },
  ])
  expect(circuit.db.pcb_trace.list()).toHaveLength(0)
})
