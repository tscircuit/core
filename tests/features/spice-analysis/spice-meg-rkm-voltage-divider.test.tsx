import { expect, test } from "bun:test"
import type { SimulationTransientVoltageGraph } from "circuit-json"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("SPICE voltage divider with 1meg over 1k from 5V simulates at ~5mV instead of 4.995V", async () => {
  const { circuit } = getTestFixture()

  circuit.add(
    <board routingDisabled>
      <voltagesource name="V1" voltage="5V" />
      <resistor name="R1" resistance="1meg" footprint="0402" />
      <resistor name="R2" resistance="1k" footprint="0402" />

      <trace from=".V1 > .pin1" to=".R1 > .pin1" />
      <trace from=".R1 > .pin2" to=".R2 > .pin1" />
      <trace from=".R2 > .pin2" to="net.GND" />
      <trace from=".V1 > .pin2" to="net.GND" />

      <voltageprobe name="VP_DIV" connectsTo=".R1 > .pin2" />

      <analogsimulation duration="2ms" timePerStep="500us" />
    </board>,
  )

  await circuit.renderUntilSettled()

  const graphs =
    circuit.db.simulation_transient_voltage_graph.list() as SimulationTransientVoltageGraph[]
  expect(graphs.length).toBeGreaterThan(0)

  const dividerGraph =
    graphs.find((g) => g.name?.includes("VP_DIV")) ?? graphs[0]!
  const dividerVoltages = dividerGraph.voltage_levels
  expect(dividerVoltages.length).toBeGreaterThan(0)
  expect(dividerVoltages[dividerVoltages.length - 1]!).toBeCloseTo(
    5 * (1000 / 1_001_000),
    5,
  )

  expect(circuit).toMatchSimulationSnapshot(import.meta.path)
})
