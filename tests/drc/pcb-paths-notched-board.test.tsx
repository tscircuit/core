import { expect, test } from "bun:test"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("report the PCB path crossing a board notch even when both ports are inside", async () => {
  // Exercise the early route check independently of clearance DRC.
  const { circuit } = getTestFixture({
    platform: { routingDrcChecksDisabled: true },
  })
  circuit.add(
    <board
      outline={[
        { x: -8, y: -5 },
        { x: 8, y: -5 },
        { x: 8, y: 5 },
        { x: 3, y: 5 },
        { x: 3, y: 0 },
        { x: 2, y: 0 },
        { x: 2, y: 5 },
        { x: -8, y: 5 },
      ]}
    >
      <resistor
        name="R1"
        resistance="1k"
        footprint="0603"
        pcbX={-5}
        pcbY={-2}
      />
      <resistor name="R2" resistance="1k" footprint="0603" pcbX={-5} pcbY={2} />
      <resistor name="R3" resistance="1k" footprint="0603" pcbX={5} pcbY={2} />
      <trace
        path={[".R1 > .pin2", ".R2 > .pin2", ".R3 > .pin1"]}
        pcbPaths={[
          [".R1 > .pin2", ".R2 > .pin2"],
          [".R2 > .pin2", ".R3 > .pin1"],
        ]}
      />
      <pcbnotetext text="SECOND PATH CROSSES NOTCH" pcbY={-4} fontSize={0.5} />
    </board>,
  )

  await circuit.renderUntilSettled()

  const traces = circuit.db.pcb_trace.list()
  expect(traces).toHaveLength(2)
  const outsideErrors = circuit.db.pcb_trace_error
    .list()
    .filter((error) => error.message.includes("outside the board boundaries"))
  expect(outsideErrors.map((error) => error.pcb_trace_id)).toEqual([
    traces[1].pcb_trace_id,
  ])
  await expect(circuit).toMatchPcbSnapshot(import.meta.path)
})
