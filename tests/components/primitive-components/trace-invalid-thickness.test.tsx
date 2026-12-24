import { expect, test } from "bun:test"
import { runAllRoutingChecks } from "@tscircuit/checks"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("manual diagonal <trace pcbPath thickness={0} /> crossed by autorouted trace reports source_invalid_component_property_error once, writes positive pcb_trace width, and completes DRC", async () => {
  const { circuit } = getTestFixture()

  circuit.add(
    <board width="20mm" height="20mm">
      <resistor
        name="R1"
        resistance="1k"
        footprint="0402"
        pcbX={-5}
        pcbY={-5}
      />
      <resistor name="R2" resistance="1k" footprint="0402" pcbX={5} pcbY={5} />
      <resistor name="R3" resistance="1k" footprint="0402" pcbX={-5} pcbY={5} />
      <resistor name="R4" resistance="1k" footprint="0402" pcbX={5} pcbY={-5} />
      <trace
        from=".R1 > .pin2"
        to=".R2 > .pin1"
        pcbPath={[{ x: 0, y: 0 }]}
        thickness={0}
      />
      <trace from=".R3 > .pin2" to=".R4 > .pin1" />
    </board>,
  )

  await circuit.renderUntilSettled()

  expect(circuit.db.pcb_autorouting_error.list()).toEqual([])
  expect(circuit.db.source_runtime_error.list()).toEqual([])

  const invalidPropErrors =
    circuit.db.source_invalid_component_property_error.list()
  expect(invalidPropErrors).toHaveLength(1)
  expect(invalidPropErrors[0]).toMatchObject({
    error_type: "source_invalid_component_property_error",
    property_name: "thickness",
    property_value: 0,
  })
  expect(invalidPropErrors[0]!.message).toBe(
    "Invalid thickness (0mm) on <trace(from:.R1 > .pin2 to:.R2 > .pin1) />: trace thickness must be greater than 0; falling back to 0.1mm.",
  )
  expect(invalidPropErrors[0]!.message).not.toMatch(/<trace#\d+/)

  const pcbTraces = circuit.db.pcb_trace.list()
  expect(pcbTraces).toHaveLength(2)
  const manualTrace = pcbTraces[0]!
  const autoroutedTrace = pcbTraces[1]!
  for (const pt of manualTrace.route) {
    if (pt.route_type === "wire") {
      expect(pt.width).toBe(0.1)
    }
  }
  for (const pt of autoroutedTrace.route) {
    if (pt.route_type === "wire") {
      expect(pt.width).toBe(0.15)
    }
  }

  const drcDiagnostics = await runAllRoutingChecks(circuit.getCircuitJson())
  const drcErrors = drcDiagnostics.filter((el) => el.type.endsWith("_error"))
  expect(drcErrors).toEqual([])
})

test("named manual diagonal <trace thickness={0} /> with explicit <autoroutingphase /> uses board minTraceWidth consistently across Circuit JSON, autorouter keepout, and DRC", async () => {
  const { circuit } = getTestFixture()

  circuit.add(
    <board width="20mm" height="20mm" minTraceWidth="0.2mm">
      <resistor
        name="R1"
        resistance="1k"
        footprint="0402"
        pcbX={-5}
        pcbY={-5}
      />
      <resistor name="R2" resistance="1k" footprint="0402" pcbX={5} pcbY={5} />
      <resistor name="R3" resistance="1k" footprint="0402" pcbX={-5} pcbY={5} />
      <resistor name="R4" resistance="1k" footprint="0402" pcbX={5} pcbY={-5} />
      <trace
        name="diag_r1_r2"
        from=".R1 > .pin2"
        to=".R2 > .pin1"
        pcbPath={[{ x: 5, y: 5 }]}
        thickness={0}
      />
      <trace name="auto_r3_r4" from=".R3 > .pin2" to=".R4 > .pin1" />
      <autoroutingphase />
    </board>,
  )

  await circuit.renderUntilSettled()

  expect(circuit.db.pcb_autorouting_error.list()).toEqual([])
  expect(circuit.db.source_runtime_error.list()).toEqual([])

  const invalidPropErrors =
    circuit.db.source_invalid_component_property_error.list()
  expect(invalidPropErrors).toHaveLength(1)
  expect(invalidPropErrors[0]).toMatchObject({
    error_type: "source_invalid_component_property_error",
    property_name: "thickness",
    property_value: 0,
  })
  expect(invalidPropErrors[0]!.message).toBe(
    'Invalid thickness (0mm) on <trace(from:.R1 > .pin2 to:.R2 > .pin1) /> (name="diag_r1_r2"): trace thickness must be greater than 0; falling back to 0.2mm.',
  )
  expect(invalidPropErrors[0]!.message).not.toMatch(/<trace#\d+/)

  const pcbTraces = circuit.db.pcb_trace.list()
  expect(pcbTraces).toHaveLength(2)
  for (const pcbTrace of pcbTraces) {
    for (const pt of pcbTrace.route) {
      if (pt.route_type === "wire") {
        expect(pt.width).toBe(0.2)
      }
    }
  }

  const drcDiagnostics = await runAllRoutingChecks(circuit.getCircuitJson())
  const drcErrors = drcDiagnostics.filter((el) => el.type.endsWith("_error"))
  expect(drcErrors).toEqual([])
})

test("negative thickness and zero width alias report source_invalid_component_property_error once per trace on both manual and autorouted traces", async () => {
  const { circuit } = getTestFixture()

  circuit.add(
    <board width="20mm" height="20mm">
      <resistor
        name="R1"
        resistance="1k"
        footprint="0402"
        pcbX={-5}
        pcbY={-4}
      />
      <resistor name="R2" resistance="1k" footprint="0402" pcbX={5} pcbY={-4} />
      <resistor name="R3" resistance="1k" footprint="0402" pcbX={-5} pcbY={4} />
      <resistor name="R4" resistance="1k" footprint="0402" pcbX={5} pcbY={4} />
      <trace
        name="manual_neg"
        from=".R1 > .pin2"
        to=".R2 > .pin1"
        pcbPath={[{ x: 0, y: 0 }]}
        thickness={-0.1}
      />
      <trace
        name="auto_zero_width"
        from=".R3 > .pin2"
        to=".R4 > .pin1"
        width={0}
      />
    </board>,
  )

  await circuit.renderUntilSettled()

  expect(circuit.db.pcb_autorouting_error.list()).toEqual([])
  expect(circuit.db.source_runtime_error.list()).toEqual([])

  const invalidPropErrors =
    circuit.db.source_invalid_component_property_error.list()
  expect(invalidPropErrors).toHaveLength(2)
  expect(invalidPropErrors[0]).toMatchObject({
    property_name: "thickness",
    property_value: -0.1,
  })
  expect(invalidPropErrors[0]!.message).toContain(
    '<trace(from:.R1 > .pin2 to:.R2 > .pin1) /> (name="manual_neg")',
  )
  expect(invalidPropErrors[0]!.message).not.toMatch(/<trace#\d+/)
  expect(invalidPropErrors[1]).toMatchObject({
    property_name: "width",
    property_value: 0,
  })
  expect(invalidPropErrors[1]!.message).toContain(
    '<trace(from:.R3 > .pin2 to:.R4 > .pin1) /> (name="auto_zero_width")',
  )
  expect(invalidPropErrors[1]!.message).not.toMatch(/<trace#\d+/)

  const pcbTraces = circuit.db.pcb_trace.list()
  expect(pcbTraces).toHaveLength(2)
  const manualTrace = pcbTraces[0]!
  const autoroutedTrace = pcbTraces[1]!
  for (const pt of manualTrace.route) {
    if (pt.route_type === "wire") {
      expect(pt.width).toBe(0.1)
    }
  }
  for (const pt of autoroutedTrace.route) {
    if (pt.route_type === "wire") {
      expect(pt.width).toBe(0.15)
    }
  }
})
