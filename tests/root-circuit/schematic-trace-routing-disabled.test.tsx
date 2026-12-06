import { expect, test } from "bun:test"
import { getTestFixture } from "../fixtures/get-test-fixture"

const TestCircuit = ({
  schematicTraceRoutingDisabled,
}: {
  schematicTraceRoutingDisabled?: boolean
}) => (
  <board
    width="20mm"
    height="10mm"
    {...(schematicTraceRoutingDisabled !== undefined
      ? ({ schematicTraceRoutingDisabled } as Record<string, unknown>)
      : {})}
  >
    <resistor
      name="R1"
      resistance="10k"
      footprint="0402"
      schX={-3}
      schY={0}
      pcbX={-4}
    />
    <resistor
      name="R2"
      resistance="10k"
      footprint="0402"
      schX={0}
      schY={0}
      pcbX={0}
    />
    <resistor
      name="R3"
      resistance="10k"
      footprint="0402"
      schX={3}
      schY={0}
      pcbX={4}
    />
    <schematicpath
      strokeWidth={0.05}
      points={[
        { x: -2, y: 1 },
        { x: 2, y: 1 },
      ]}
    />
    <schematictext text="AUTH_NOTE" schX={0} schY={2} />
    <trace
      path={[".R1 > .pin2", ".R2 > .pin1", ".R3 > .pin1"]}
      schDisplayLabel="BUS"
    />
    <trace from=".R1 > .pin1" to="net.GND" />
    <trace from=".R3 > .pin2" to="net.GND" />
  </board>
)

test("schematicTraceRoutingDisabled skips automatic schematic trace routing while preserving schematic and PCB elements", async () => {
  const baseline = getTestFixture({
    platform: { pcbDisabled: true },
  })
  baseline.circuit.add(<TestCircuit />)
  await baseline.circuit.renderUntilSettled()
  const baselineJson = baseline.circuit.getCircuitJson()

  const disabled = getTestFixture({
    platform: {
      pcbDisabled: true,
      schematicTraceRoutingDisabled: true,
    } as any,
  })
  disabled.circuit.add(<TestCircuit />)
  await disabled.circuit.renderUntilSettled()
  const disabledJson = disabled.circuit.getCircuitJson()

  expect(
    baselineJson.filter((e) => e.type === "schematic_trace").length,
  ).toBeGreaterThan(0)
  expect(disabledJson.filter((e) => e.type === "schematic_trace")).toHaveLength(
    0,
  )
  expect(
    disabledJson.filter((e) => e.type === "schematic_net_label"),
  ).toHaveLength(0)
  expect(
    disabledJson.filter(
      (e) => e.type === "schematic_text" && "source_trace_id" in e,
    ),
  ).toHaveLength(0)

  // Schematic components, ports, and user schematic primitives are preserved.
  expect(
    disabledJson.filter((e) => e.type === "schematic_component").length,
  ).toBe(baselineJson.filter((e) => e.type === "schematic_component").length)
  expect(disabledJson.filter((e) => e.type === "schematic_port").length).toBe(
    baselineJson.filter((e) => e.type === "schematic_port").length,
  )
  expect(disabledJson.filter((e) => e.type === "schematic_path").length).toBe(
    baselineJson.filter((e) => e.type === "schematic_path").length,
  )
  expect(
    disabledJson.some(
      (e) => e.type === "schematic_text" && e.text === "AUTH_NOTE",
    ),
  ).toBe(true)
  expect(disabledJson.filter((e) => e.type === "source_trace").length).toBe(
    baselineJson.filter((e) => e.type === "source_trace").length,
  )
})

test("schematicTraceRoutingDisabled follows circuit override -> platform -> board prop precedence", async () => {
  // Board prop enables it when platform/override are unset
  const fromBoard = getTestFixture({ platform: { pcbDisabled: true } })
  fromBoard.circuit.add(<TestCircuit schematicTraceRoutingDisabled />)
  await fromBoard.circuit.renderUntilSettled()
  expect(
    fromBoard.circuit
      .getCircuitJson()
      .filter((e) => e.type === "schematic_trace"),
  ).toHaveLength(0)

  // Circuit override false overrides platform true
  const overrideFalse = getTestFixture({
    platform: {
      pcbDisabled: true,
      schematicTraceRoutingDisabled: true,
    } as any,
  })
  ;(overrideFalse.circuit as any).schematicTraceRoutingDisabled = false
  overrideFalse.circuit.add(<TestCircuit schematicTraceRoutingDisabled />)
  await overrideFalse.circuit.renderUntilSettled()
  expect(
    overrideFalse.circuit
      .getCircuitJson()
      .filter((e) => e.type === "schematic_trace").length,
  ).toBeGreaterThan(0)
})

test("schematicTraceRoutingDisabled preserves PCB output and propagates to isolated subcircuits", async () => {
  const fixture = getTestFixture({
    platform: { schematicTraceRoutingDisabled: true } as any,
  })
  fixture.circuit.add(
    <board width="20mm" height="10mm">
      <subcircuit name="S1">
        <resistor
          name="R1"
          resistance="10k"
          footprint="0402"
          schX={-2}
          pcbX={-2}
        />
        <resistor
          name="R2"
          resistance="10k"
          footprint="0402"
          schX={2}
          pcbX={2}
        />
        <trace from=".R1 > .pin2" to=".R2 > .pin1" />
      </subcircuit>
    </board>,
  )
  await fixture.circuit.renderUntilSettled()
  const json = fixture.circuit.getCircuitJson()

  expect(json.filter((e) => e.type === "schematic_trace")).toHaveLength(0)
  expect(json.filter((e) => e.type === "schematic_component")).toHaveLength(2)
  expect(json.filter((e) => e.type === "pcb_component")).toHaveLength(2)
})
