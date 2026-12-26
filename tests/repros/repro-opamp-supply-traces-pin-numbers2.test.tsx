import { expect, test } from "bun:test"
import type { RootCircuit } from "lib/RootCircuit"
import type { Port } from "lib/components/primitive-components/Port"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

function getSourcePortName(circuit: RootCircuit, selector: string) {
  const port = circuit.selectOne(selector) as Port
  return circuit.db.source_port.get(port.source_port_id!)!.name
}

test("opamp trace supply wiring preserves PCB pad mapping, aliases, netlabels, and unpowered symbol selection", async () => {
  const { circuit } = getTestFixture()

  circuit.add(
    <board width="32mm" height="16mm" routingDisabled>
      <opamp
        name="U_CONN"
        footprint="soic8"
        pcbX={-10}
        schX={-8}
        connections={{
          output: "net.OUT_A",
          positive_supply: "net.VCC",
          negative_supply: "net.VEE",
        }}
      />

      <opamp name="U_TRACE" footprint="soic8" pcbX={-2} schX={-2} />
      <trace from=".U_TRACE > .output" to="net.OUT_B" />
      <trace from=".U_TRACE > .vcc" to="net.VCC" />
      <trace from=".U_TRACE > .vee" to="net.VEE" />

      <opamp name="U_NETLABEL" footprint="soic8" pcbX={6} schX={4} />
      <netlabel net="VCC" connection="U_NETLABEL.positive_supply" />

      <opamp name="U_UNPOWERED" footprint="soic8" pcbX={12} schX={10} />
      <trace from=".U_UNPOWERED > .output" to="net.OUT_C" />
    </board>,
  )

  await circuit.renderUntilSettled()

  const getPadHints = (name: string, alias: string) => {
    const port = circuit.selectOne(`.${name} > .${alias}`) as Port
    const pcbPort = circuit.db.pcb_port.getWhere({
      source_port_id: port.source_port_id!,
    })!
    const pad = circuit.db.pcb_smtpad
      .list()
      .find((p) => p.pcb_port_id === pcbPort.pcb_port_id)!
    return pad.port_hints
  }

  // Footprint pad assignments match identically between connections and <trace>
  for (const alias of ["output", "positive_supply", "negative_supply"]) {
    expect(getPadHints("U_TRACE", alias)).toEqual(getPadHints("U_CONN", alias))
  }

  const getSymbolInfo = (name: string) => {
    const sc = circuit.db.source_component.getWhere({ name })!
    const schc = circuit.db.schematic_component.getWhere({
      source_component_id: sc.source_component_id,
    })!
    const portCount = circuit.db.schematic_port.list({
      schematic_component_id: schc.schematic_component_id,
    }).length
    return { symbolName: schc.symbol_name, portCount }
  }

  expect(getSymbolInfo("U_CONN")).toEqual({
    symbolName: "opamp_with_power_right",
    portCount: 5,
  })
  expect(getSymbolInfo("U_TRACE")).toEqual({
    symbolName: "opamp_with_power_right",
    portCount: 5,
  })
  expect(getSymbolInfo("U_NETLABEL")).toEqual({
    symbolName: "opamp_with_power_right",
    portCount: 5,
  })
  expect(getSymbolInfo("U_UNPOWERED")).toEqual({
    symbolName: "opamp_no_power_right",
    portCount: 3,
  })
  expect(getSourcePortName(circuit, ".U_UNPOWERED > .output")).toBe("pin4")
})
