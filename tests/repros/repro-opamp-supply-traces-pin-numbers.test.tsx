import { expect, test } from "bun:test"
import type { Port } from "lib/components/primitive-components/Port"
import type { RootCircuit } from "lib/RootCircuit"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

function getSourcePortName(circuit: RootCircuit, selector: string) {
  const port = circuit.selectOne(selector) as Port
  return circuit.db.source_port.get(port.source_port_id!)!.name
}

test("opamp supply pins move and vanish from the schematic when wired with traces", () => {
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

  // Same aliases, different pin numbers (and footprint pads)
  expect(getSourcePortName(circuit, ".U_CONNECTIONS > .output")).toBe("pin4")
  expect(getSourcePortName(circuit, ".U_TRACES > .output")).toBe("pin3")
  expect(getSourcePortName(circuit, ".U_CONNECTIONS > .positive_supply")).toBe(
    "pin5",
  )
  expect(getSourcePortName(circuit, ".U_TRACES > .positive_supply")).toBe(
    "pin4",
  )

  expect(circuit).toMatchSchematicSnapshot(import.meta.path)
})
