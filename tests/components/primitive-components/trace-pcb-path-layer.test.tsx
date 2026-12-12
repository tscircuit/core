import { test, expect } from "bun:test"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

const twoPlatedHoles = (pcbPathLayer?: "inner2") => (
  <board width="12mm" height="8mm" layers={4}>
    <pinheader name="J1" pinCount={1} pcbX={-4} pcbY={0} />
    <pinheader name="J2" pinCount={1} pcbX={4} pcbY={0} />
    <trace
      from=".J1 > .pin1"
      to=".J2 > .pin1"
      pcbPathRelativeTo=".J1 > .pin1"
      pcbPathLayer={pcbPathLayer}
      pcbPath={[
        { x: 2, y: 2 },
        { x: 6, y: 2 },
      ]}
    />
  </board>
)

const wireLayers = (circuit: any) =>
  circuit.db.pcb_trace
    .list()
    .flatMap((t: any) => t.route)
    .filter((p: any) => p.route_type === "wire")
    .map((p: any) => p.layer)

test("pcbPathLayer starts a pcbPath on an inner layer of a plated hole", async () => {
  const { circuit } = getTestFixture()
  circuit.add(twoPlatedHoles("inner2"))
  await circuit.renderUntilSettled()

  expect(new Set(wireLayers(circuit))).toEqual(new Set(["inner2"]))
  expect(circuit.db.pcb_via.list()).toHaveLength(0)
  expect(circuit.db.pcb_trace_error.list()).toHaveLength(0)
})

test("without pcbPathLayer a pcbPath still starts on the anchor's first layer", async () => {
  const { circuit } = getTestFixture()
  circuit.add(twoPlatedHoles())
  await circuit.renderUntilSettled()

  expect(new Set(wireLayers(circuit))).toEqual(new Set(["top"]))
})

test("pcbPathLayer on a layer the anchor port is not on is an error", async () => {
  const { circuit } = getTestFixture()
  circuit.add(
    <board width="12mm" height="8mm" layers={4}>
      <resistor name="R1" resistance="1k" footprint="0402" pcbX={-3} />
      <resistor name="R2" resistance="1k" footprint="0402" pcbX={3} />
      <trace
        from=".R1 > .pin2"
        to=".R2 > .pin1"
        pcbPathRelativeTo=".R1 > .pin2"
        pcbPathLayer="inner1"
        pcbPath={[{ x: 1, y: 1 }]}
      />
    </board>,
  )
  await circuit.renderUntilSettled()

  expect(circuit.db.pcb_trace_error.list()).toContainEqual(
    expect.objectContaining({
      message: expect.stringContaining(
        'pcbPathLayer "inner1" is not a layer of',
      ),
    }),
  )
})
