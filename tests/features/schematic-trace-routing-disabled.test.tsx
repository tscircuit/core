import { expect, test } from "bun:test"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

const buildDesign = (boardExtraProps?: {
  schematicTraceRoutingDisabled?: boolean
}) => (
  <board width="40mm" height="30mm" {...boardExtraProps}>
    <chip
      name="U1"
      footprint="soic8"
      schX={0}
      schY={0}
      pcbX={0}
      pcbY={0}
      symbol={
        <symbol>
          <schematicrect
            schX={0}
            schY={0}
            width={2}
            height={2}
            isFilled={false}
          />
          <schematicpath
            points={[
              { x: -0.5, y: -0.5 },
              { x: 0.5, y: 0.5 },
            ]}
          />
          <port name="pin1" direction="left" schX={-1} schY={0.5} />
          <port name="pin2" direction="left" schX={-1} schY={-0.5} />
          <port name="pin3" direction="right" schX={1} schY={0.5} />
          <port name="pin4" direction="right" schX={1} schY={-0.5} />
        </symbol>
      }
    />
    <resistor
      name="R1"
      resistance="10k"
      footprint="0402"
      schX={-5}
      schY={1}
      pcbX={-8}
      pcbY={4}
    />
    <resistor
      name="R2"
      resistance="10k"
      footprint="0402"
      schX={-5}
      schY={-1}
      pcbX={-8}
      pcbY={-4}
    />
    <resistor
      name="R3"
      resistance="4.7k"
      footprint="0402"
      schX={5}
      schY={0}
      pcbX={8}
      pcbY={0}
    />
    <schematicpath
      points={[
        { x: -4, y: 1 },
        { x: -1, y: 0.5 },
      ]}
    />
    <schematictext text="USER_NOTE" schX={0} schY={3} />
    <schematicbox title="UserBox" schX={0} schY={0} width={14} height={8} />
    <trace path={[".U1 > .pin1", ".R1 > .pin1", ".R2 > .pin1"]} />
    <trace from=".U1 > .pin3" to=".R3 > .pin1" />
    <trace from=".U1 > .pin2" to="net.GND" />
    <trace from=".R2 > .pin2" to="net.GND" />
    <trace from=".R3 > .pin2" to="net.VCC" />
  </board>
)

test("schematicTraceRoutingDisabled skips auto-routed schematic traces while preserving schematic and PCB elements", async () => {
  const control = getTestFixture()
  control.circuit.add(buildDesign())
  await control.circuit.renderUntilSettled()
  const controlJson = control.circuit.getCircuitJson()

  const skipped = getTestFixture({
    platform: { schematicTraceRoutingDisabled: true },
  })
  skipped.circuit.add(buildDesign())
  await skipped.circuit.renderUntilSettled()
  const skippedJson = skipped.circuit.getCircuitJson()

  // Control emits auto-routed schematic traces
  const controlSchematicTraces = controlJson.filter(
    (e) => e.type === "schematic_trace",
  )
  expect(controlSchematicTraces.length).toBeGreaterThan(0)

  // Disabled emits zero auto-routed schematic traces and zero auto-generated schematic net labels
  expect(skippedJson.filter((e) => e.type === "schematic_trace")).toHaveLength(
    0,
  )
  expect(
    skippedJson.filter((e) => e.type === "schematic_net_label"),
  ).toHaveLength(0)

  // No trace-labeled schematic_text (carrying source_trace_id)
  const skippedTraceLabels = skippedJson.filter(
    (e) =>
      e.type === "schematic_text" &&
      "source_trace_id" in e &&
      e.source_trace_id,
  )
  expect(skippedTraceLabels).toHaveLength(0)

  // No fatal errors
  expect(
    skippedJson.filter((e) => e.type === "source_runtime_error"),
  ).toHaveLength(0)

  // Source, schematic components/ports/user primitives, and PCB elements are preserved
  const countByType = (json: typeof controlJson, type: string) =>
    json.filter((e) => e.type === type).length

  expect(countByType(skippedJson, "source_component")).toBe(
    countByType(controlJson, "source_component"),
  )
  expect(countByType(skippedJson, "source_port")).toBe(
    countByType(controlJson, "source_port"),
  )
  expect(countByType(skippedJson, "source_trace")).toBe(
    countByType(controlJson, "source_trace"),
  )
  expect(countByType(skippedJson, "schematic_component")).toBe(
    countByType(controlJson, "schematic_component"),
  )
  expect(countByType(skippedJson, "schematic_port")).toBe(
    countByType(controlJson, "schematic_port"),
  )
  expect(countByType(skippedJson, "schematic_path")).toBe(
    countByType(controlJson, "schematic_path"),
  )
  expect(countByType(skippedJson, "schematic_box")).toBe(
    countByType(controlJson, "schematic_box"),
  )
  expect(
    skippedJson.some(
      (e) => e.type === "schematic_text" && e.text === "USER_NOTE",
    ),
  ).toBe(true)
  expect(countByType(skippedJson, "pcb_component")).toBe(
    countByType(controlJson, "pcb_component"),
  )
  expect(countByType(skippedJson, "pcb_trace")).toBeGreaterThan(0)
})

test("schematicTraceRoutingDisabled respects precedence: circuit override > platform > board prop > false", async () => {
  // 1. Default is false
  const defaultFix = getTestFixture()
  defaultFix.circuit.add(
    <board width="20mm" height="20mm" routingDisabled>
      <resistor name="R1" resistance="1k" footprint="0402" schX={-2} schY={0} />
      <resistor name="R2" resistance="1k" footprint="0402" schX={2} schY={0} />
      <trace from=".R1 > .pin2" to=".R2 > .pin1" />
    </board>,
  )
  expect(defaultFix.circuit.schematicTraceRoutingDisabled).toBe(false)
  await defaultFix.circuit.renderUntilSettled()
  expect(defaultFix.circuit.db.schematic_trace.list().length).toBeGreaterThan(0)

  // 2. Board prop enables it when platform and circuit override are unset
  const boardPropFix = getTestFixture()
  boardPropFix.circuit.add(
    <board
      width="20mm"
      height="20mm"
      routingDisabled
      schematicTraceRoutingDisabled
    >
      <resistor name="R1" resistance="1k" footprint="0402" schX={-2} schY={0} />
      <resistor name="R2" resistance="1k" footprint="0402" schX={2} schY={0} />
      <trace from=".R1 > .pin2" to=".R2 > .pin1" />
    </board>,
  )
  expect(boardPropFix.circuit.schematicTraceRoutingDisabled).toBe(true)
  await boardPropFix.circuit.renderUntilSettled()
  expect(boardPropFix.circuit.db.schematic_trace.list()).toHaveLength(0)
  expect(
    boardPropFix.circuit.db.schematic_component.list().length,
  ).toBeGreaterThanOrEqual(2)

  // 3. Platform false overrides board prop true
  const platformOverrideFix = getTestFixture({
    platform: { schematicTraceRoutingDisabled: false },
  })
  platformOverrideFix.circuit.add(
    <board
      width="20mm"
      height="20mm"
      routingDisabled
      schematicTraceRoutingDisabled
    >
      <resistor name="R1" resistance="1k" footprint="0402" schX={-2} schY={0} />
      <resistor name="R2" resistance="1k" footprint="0402" schX={2} schY={0} />
      <trace from=".R1 > .pin2" to=".R2 > .pin1" />
    </board>,
  )
  expect(platformOverrideFix.circuit.schematicTraceRoutingDisabled).toBe(false)
  await platformOverrideFix.circuit.renderUntilSettled()
  expect(
    platformOverrideFix.circuit.db.schematic_trace.list().length,
  ).toBeGreaterThan(0)

  // 4. Circuit override true overrides platform false
  const circuitOverrideFix = getTestFixture({
    platform: { schematicTraceRoutingDisabled: false },
  })
  circuitOverrideFix.circuit.schematicTraceRoutingDisabled = true
  circuitOverrideFix.circuit.add(
    <board width="20mm" height="20mm" routingDisabled>
      <resistor name="R1" resistance="1k" footprint="0402" schX={-2} schY={0} />
      <resistor name="R2" resistance="1k" footprint="0402" schX={2} schY={0} />
      <trace from=".R1 > .pin2" to=".R2 > .pin1" />
    </board>,
  )
  expect(circuitOverrideFix.circuit.schematicTraceRoutingDisabled).toBe(true)
  await circuitOverrideFix.circuit.renderUntilSettled()
  expect(circuitOverrideFix.circuit.db.schematic_trace.list()).toHaveLength(0)
})

test("schematicTraceRoutingDisabled handles multi-port traces safely even with per-trace router enabled", async () => {
  const { circuit } = getTestFixture({
    platform: { schematicTraceRoutingDisabled: true },
  })
  circuit._featureMspSchematicTraceRouting = false
  circuit.add(
    <board width="30mm" height="20mm" routingDisabled>
      <resistor name="R1" resistance="1k" footprint="0402" schX={-4} schY={0} />
      <resistor name="R2" resistance="1k" footprint="0402" schX={0} schY={0} />
      <resistor name="R3" resistance="1k" footprint="0402" schX={4} schY={0} />
      <trace path={[".R1 > .pin1", ".R2 > .pin1", ".R3 > .pin1"]} />
      <trace from=".R1 > .pin2" to=".R2 > .pin2" schDisplayLabel="SIG" />
    </board>,
  )
  await circuit.renderUntilSettled()
  expect(circuit.db.schematic_trace.list()).toHaveLength(0)
  expect(circuit.db.schematic_net_label.list()).toHaveLength(0)
  expect(circuit.db.schematic_component.list().length).toBeGreaterThanOrEqual(3)
})

test("schematicTraceRoutingDisabled propagates to isolated subcircuits and skips NetLabel auto-routing", async () => {
  const buildSubcircuitAndNetLabel = () => (
    <board width="30mm" height="20mm" routingDisabled>
      <subcircuit name="S1" _subcircuitCachingEnabled>
        <resistor
          name="R1"
          resistance="1k"
          footprint="0402"
          schX={-2}
          schY={0}
        />
        <resistor
          name="R2"
          resistance="1k"
          footprint="0402"
          schX={2}
          schY={0}
        />
        <trace from=".R1 > .pin2" to=".R2 > .pin1" />
      </subcircuit>
      <resistor name="R3" resistance="1k" footprint="0402" schX={0} schY={4} />
      <netlabel net="VCC" connectsTo=".R3 > .pin1" schX={-3} schY={5} />
    </board>
  )

  const control = getTestFixture()
  control.circuit.add(buildSubcircuitAndNetLabel())
  await control.circuit.renderUntilSettled()
  expect(
    control.circuit.getCircuitJson().filter((e) => e.type === "schematic_trace")
      .length,
  ).toBeGreaterThan(0)

  const skipped = getTestFixture({
    platform: { schematicTraceRoutingDisabled: true },
  })
  skipped.circuit.add(buildSubcircuitAndNetLabel())
  await skipped.circuit.renderUntilSettled()
  const cj = skipped.circuit.getCircuitJson()
  expect(cj.filter((e) => e.type === "schematic_trace")).toHaveLength(0)
  expect(
    cj.filter((e) => e.type === "schematic_component").length,
  ).toBeGreaterThanOrEqual(3)
  expect(
    cj.filter((e) => e.type === "schematic_port").length,
  ).toBeGreaterThanOrEqual(6)
})
