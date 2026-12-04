import { expect, test } from "bun:test"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("bounded pcbPack group avoids external fixed components on the same layer", async () => {
  const { circuit } = getTestFixture()

  circuit.add(
    <board width="40mm" height="30mm">
      <chip name="U1" footprint="soic8" pcbX={0} pcbY={0} />
      <group name="G" pcbPack pcbX={0} pcbY={0} width="30mm" height="14mm">
        <resistor name="R1" resistance="10k" footprint="0603" />
        <resistor name="R2" resistance="10k" footprint="0603" />
        <resistor name="R3" resistance="10k" footprint="0603" />
        <resistor name="R4" resistance="10k" footprint="0603" />
        <resistor name="R5" resistance="10k" footprint="0603" />
        <resistor name="R6" resistance="10k" footprint="0603" />
      </group>
    </board>,
  )

  await circuit.renderUntilSettled()

  const circuitJson = circuit.getCircuitJson()
  const overlapErrors = circuitJson.filter(
    (el) =>
      el.type === "pcb_courtyard_overlap_error" ||
      el.type === "pcb_footprint_overlap_error",
  )
  expect(overlapErrors).toHaveLength(0)

  const u1 = circuit.db.pcb_component
    .list()
    .find((c) => c.center.x === 0 && c.center.y === 0)
  expect(u1).toBeDefined()

  const packedResistors = circuit.db.pcb_component
    .list()
    .filter((c) => c.position_mode === "packed")
  expect(packedResistors).toHaveLength(6)

  for (const r of packedResistors) {
    expect(Math.abs(r.center.x)).toBeLessThanOrEqual(15)
    expect(Math.abs(r.center.y)).toBeLessThanOrEqual(7)
    const dx = Math.abs(r.center.x - u1!.center.x)
    const dy = Math.abs(r.center.y - u1!.center.y)
    const overlapsU1 =
      dx < (r.width + u1!.width) / 2 && dy < (r.height + u1!.height) / 2
    expect(overlapsU1).toBe(false)
  }

  expect(circuit).toMatchPcbSnapshot(import.meta.path)
})

test("offset pcbPack group transforms external fixed component obstacles into local packing space", async () => {
  const { circuit } = getTestFixture()

  circuit.add(
    <board width="50mm" height="40mm">
      <chip name="U1" footprint="soic8" pcbX="10mm" pcbY="-5mm" />
      <group
        name="G"
        pcbPack
        pcbX="10mm"
        pcbY="-5mm"
        width="24mm"
        height="14mm"
      >
        <resistor name="R1" resistance="10k" footprint="0603" />
        <resistor name="R2" resistance="10k" footprint="0603" />
      </group>
    </board>,
  )

  await circuit.renderUntilSettled()

  const overlapErrors = circuit
    .getCircuitJson()
    .filter(
      (el) =>
        el.type === "pcb_courtyard_overlap_error" ||
        el.type === "pcb_footprint_overlap_error",
    )
  expect(overlapErrors).toHaveLength(0)

  const u1 = circuit.db.pcb_component
    .list()
    .find((c) => c.position_mode === "relative_to_group_anchor")!
  const packed = circuit.db.pcb_component
    .list()
    .filter((c) => c.position_mode === "packed")
  expect(packed).toHaveLength(2)

  for (const r of packed) {
    const dx = Math.abs(r.center.x - u1.center.x)
    const dy = Math.abs(r.center.y - u1.center.y)
    const overlapsU1 =
      dx < (r.width + u1.width) / 2 && dy < (r.height + u1.height) / 2
    expect(overlapsU1).toBe(false)
  }
})

test("pcbPack group ignores external SMT fixed components on the opposite PCB layer", async () => {
  const { circuit } = getTestFixture()

  circuit.add(
    <board width="30mm" height="30mm">
      <chip name="U1" footprint="soic8" layer="bottom" pcbX={0} pcbY={0} />
      <group name="G" pcbPack pcbX={0} pcbY={0} width="6mm" height="6mm">
        <resistor name="R1" resistance="10k" footprint="0603" />
      </group>
    </board>,
  )

  await circuit.renderUntilSettled()

  const overlapErrors = circuit
    .getCircuitJson()
    .filter((el) => el.type === "pcb_courtyard_overlap_error")
  expect(overlapErrors).toHaveLength(0)

  const packed = circuit.db.pcb_component
    .list()
    .filter((c) => c.position_mode === "packed")
  expect(packed).toHaveLength(1)
  expect(packed[0]!.center.x).toBeCloseTo(0, 1)
  expect(packed[0]!.center.y).toBeCloseTo(0, 1)
})
