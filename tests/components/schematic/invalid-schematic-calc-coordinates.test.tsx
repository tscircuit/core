import { expect, test } from "bun:test"
import "lib/register-catalogue"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("rejects calc() expression in schX with validation error and no NaN schematic center", async () => {
  const { circuit } = getTestFixture()

  circuit.add(
    <board width={40} height={30} routingDisabled>
      <chip
        name="U1"
        footprint="soic8"
        pinLabels={{ pin1: "IN", pin2: "OUT" }}
        schX={3}
        pcbX={0}
      />
      <resistor
        name="R1"
        resistance="1k"
        footprint="0603"
        pcbX={-6}
        schX="calc(U1.pin1.x - 2mm)"
      />
    </board>,
  )

  await circuit.renderUntilSettled()

  const errors = circuit.db.source_failed_to_create_component_error.list()
  expect(errors).toHaveLength(1)
  expect(errors[0].component_name).toBe("R1")
  expect(errors[0].message).toContain("schX")
  expect(errors[0].message).toContain("calc(U1.pin1.x - 2mm)")
  expect(Number.isFinite(errors[0].schematic_center?.x)).toBe(true)
  expect(Number.isFinite(errors[0].schematic_center?.y)).toBe(true)

  const r1Source = circuit.db.source_component
    .list()
    .find((c) => c.name === "R1")
  expect(r1Source).toBeUndefined()

  for (const schComp of circuit.db.schematic_component.list()) {
    expect(Number.isFinite(schComp.center.x)).toBe(true)
    expect(Number.isFinite(schComp.center.y)).toBe(true)
  }
})

test("rejects board-relative and constant calc() expressions in schX and schY", async () => {
  const { circuit } = getTestFixture()

  circuit.add(
    <board width={40} height={30} routingDisabled>
      <resistor
        name="R1"
        resistance="1k"
        footprint="0603"
        schY="calc(board.minX + 3mm)"
      />
      <resistor
        name="R2"
        resistance="1k"
        footprint="0603"
        schX="calc(1mm + 2mm)"
      />
      <resistor
        name="R3"
        resistance="1k"
        footprint="0603"
        schX={Number.NaN}
        schY={Number.POSITIVE_INFINITY}
      />
    </board>,
  )

  await circuit.renderUntilSettled()

  const errors = circuit.db.source_failed_to_create_component_error.list()
  expect(errors).toHaveLength(3)
  expect(errors.map((e) => e.component_name)).toEqual(["R1", "R2", "R3"])
  expect(errors[0].message).toContain("schY")
  expect(errors[1].message).toContain("schX")
  expect(errors[2].message).toContain("schX")
  expect(errors[2].message).toContain("schY")

  for (const err of errors) {
    expect(Number.isFinite(err.schematic_center?.x)).toBe(true)
    expect(Number.isFinite(err.schematic_center?.y)).toBe(true)
  }
})

test("accepts valid finite string and numeric schX/schY coordinates", async () => {
  const { circuit } = getTestFixture()

  circuit.add(
    <board width={40} height={30} routingDisabled>
      <resistor
        name="R1"
        resistance="1k"
        footprint="0603"
        schX="3mm"
        schY="-2.5mm"
      />
    </board>,
  )

  await circuit.renderUntilSettled()

  expect(
    circuit.db.source_failed_to_create_component_error.list(),
  ).toHaveLength(0)
  const r1Source = circuit.db.source_component
    .list()
    .find((c) => c.name === "R1")!
  const r1Sch = circuit.db.schematic_component.getWhere({
    source_component_id: r1Source.source_component_id,
  })!
  expect(r1Sch.center).toEqual({ x: 3, y: -2.5 })
})
