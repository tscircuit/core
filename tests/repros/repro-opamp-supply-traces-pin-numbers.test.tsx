import { expect, test } from "bun:test"
import type { RootCircuit } from "lib/RootCircuit"
import type { Port } from "lib/components/primitive-components/Port"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

function getSourcePortName(circuit: RootCircuit, selector: string) {
  const port = circuit.selectOne(selector) as Port
  return circuit.db.source_port.get(port.source_port_id!)!.name
}

test("opamp supply wired with traces keeps identical pin numbers and renders supply ports on schematic", () => {
  const { circuit } = getTestFixture({ platform: { pcbDisabled: true } })

  circuit.add(
    <board routingDisabled>
      <opamp
        name="U_CONNECTIONS"
        schX={-3}
        schY={0}
        connections={{
          output: "net.OUT_A",
          positive_supply: "net.VCC",
          negative_supply: "net.VEE",
        }}
      />
      <schematictext
        text="supply via connections"
        fontSize={0.25}
        schX={-3}
        schY={-1.5}
      />

      <opamp name="U_TRACES" schX={3} schY={0} />
      <trace from=".U_TRACES > .output" to="net.OUT_B" />
      <trace from=".U_TRACES > .positive_supply" to="net.VCC" />
      <trace from=".U_TRACES > .negative_supply" to="net.VEE" />
      <schematictext
        text="same supply via <trace>"
        fontSize={0.25}
        schX={3}
        schY={-1.5}
      />
    </board>,
  )

  circuit.render()

  // Both wiring styles resolve aliases to identical pin numbers
  for (const [alias, expectedPin] of [
    ["non_inverting_input", "pin1"],
    ["inverting_input", "pin2"],
    ["negative_supply", "pin3"],
    ["output", "pin4"],
    ["positive_supply", "pin5"],
  ] as const) {
    expect(getSourcePortName(circuit, `.U_CONNECTIONS > .${alias}`)).toBe(
      expectedPin,
    )
    expect(getSourcePortName(circuit, `.U_TRACES > .${alias}`)).toBe(
      expectedPin,
    )
  }

  // Both components render the powered op-amp symbol with all 5 schematic ports
  for (const name of ["U_CONNECTIONS", "U_TRACES"]) {
    const sourceComp = circuit.db.source_component.getWhere({ name })!
    const schComp = circuit.db.schematic_component.getWhere({
      source_component_id: sourceComp.source_component_id,
    })!
    expect(schComp.symbol_name).toBe("opamp_with_power_right")
    expect(
      circuit.db.schematic_port.list({
        schematic_component_id: schComp.schematic_component_id,
      }),
    ).toHaveLength(5)
  }

  expect(circuit).toMatchSchematicSnapshot(import.meta.path)
})
