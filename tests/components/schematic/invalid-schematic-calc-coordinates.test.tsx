import { expect, test } from "bun:test"
import "lib/register-catalogue"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("reports source_invalid_component_property_error for schX calc() while preserving PCB component, trace, and finite schematic center", async () => {
  const { circuit } = getTestFixture()

  circuit.add(
    <board width={40} height={30}>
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
      <trace from=".R1 > .pin1" to=".U1 > .IN" />
    </board>,
  )

  await circuit.renderUntilSettled()

  const propertyErrors =
    circuit.db.source_invalid_component_property_error.list()
  expect(propertyErrors).toHaveLength(1)
  expect(propertyErrors[0].property_name).toBe("schX")
  expect(propertyErrors[0].message).toContain("calc(U1.pin1.x - 2mm)")
  expect(
    circuit.db.source_failed_to_create_component_error.list(),
  ).toHaveLength(0)
  expect(circuit.db.source_trace_not_connected_error.list()).toHaveLength(0)

  const r1Source = circuit.db.source_component
    .list()
    .find((c) => c.name === "R1")!
  expect(r1Source).toBeDefined()
  expect(propertyErrors[0].source_component_id).toBe(
    r1Source.source_component_id,
  )

  const r1Pcb = circuit.db.pcb_component.getWhere({
    source_component_id: r1Source.source_component_id,
  })!
  expect(r1Pcb).toBeDefined()
  expect(r1Pcb.center).toEqual({ x: -6, y: 0 })
  expect(circuit.db.pcb_trace.list().length).toBeGreaterThan(0)

  const r1Sch = circuit.db.schematic_component.getWhere({
    source_component_id: r1Source.source_component_id,
  })!
  expect(r1Sch).toBeDefined()
  expect(Number.isFinite(r1Sch.center.x)).toBe(true)
  expect(Number.isFinite(r1Sch.center.y)).toBe(true)
})

test("reports source_invalid_component_property_error for board-relative and constant calc() in schX/schY without NaN centers", async () => {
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

  const propertyErrors =
    circuit.db.source_invalid_component_property_error.list()
  expect(propertyErrors).toHaveLength(2)
  expect(propertyErrors.map((e) => e.property_name)).toEqual(["schY", "schX"])

  const creationErrors =
    circuit.db.source_failed_to_create_component_error.list()
  expect(creationErrors).toHaveLength(1)
  expect(creationErrors[0].component_name).toBe("R3")
  expect(Number.isFinite(creationErrors[0].schematic_center?.x)).toBe(true)
  expect(Number.isFinite(creationErrors[0].schematic_center?.y)).toBe(true)

  for (const schComp of circuit.db.schematic_component.list()) {
    expect(Number.isFinite(schComp.center.x)).toBe(true)
    expect(Number.isFinite(schComp.center.y)).toBe(true)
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
    circuit.db.source_invalid_component_property_error.list(),
  ).toHaveLength(0)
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
