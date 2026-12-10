import { expect, test } from "bun:test"
import type { SpiceEngine } from "@tscircuit/props"
import { getTestFixture } from "tests/fixtures/get-test-fixture"
import "tests/fixtures/simulation-matcher"
import { isGraphScopeTrace } from "./isGraphScopeTrace"

const timestamps_ms = Array.from({ length: 5 }, (_, index) => index)

const fakeSpiceEngine: SpiceEngine = {
  async simulate() {
    return {
      simulationResultCircuitJson: [
        {
          type: "simulation_transient_voltage_graph",
          simulation_experiment_id: "fake",
          name: "VIN",
          timestamps_ms,
          voltage_levels: [5, 5, 5, 5, 5],
          time_per_step: 1,
          start_time_ms: 0,
          end_time_ms: 4,
        },
        {
          type: "simulation_transient_voltage_graph",
          simulation_experiment_id: "fake",
          name: "VOUT",
          timestamps_ms,
          voltage_levels: [0, 1.8, 3.1, 3.25, 3.3],
          time_per_step: 1,
          start_time_ms: 0,
          end_time_ms: 4,
        },
        {
          type: "simulation_transient_current_graph",
          simulation_experiment_id: "fake",
          name: "IIN",
          timestamps_ms,
          current_levels: [0.018, 0.014, 0.009, 0.004, 0.002],
          time_per_step: 1,
          start_time_ms: 0,
          end_time_ms: 4,
        },
        {
          type: "simulation_transient_current_graph",
          simulation_experiment_id: "fake",
          name: "ILOAD",
          timestamps_ms,
          current_levels: [0, 0.0005, 0.001, 0.0015, 0.002],
          time_per_step: 1,
          start_time_ms: 0,
          end_time_ms: 4,
        },
      ],
    }
  },
}

test("simulation graph renders multiple scope channels with independent axes", async () => {
  const { circuit } = getTestFixture({
    platform: {
      spiceEngineMap: {
        fake: fakeSpiceEngine,
      },
    },
  })

  circuit.add(
    <board width="10mm" height="10mm" schMaxTraceDistance={10} routingDisabled>
      <voltagesource name="V1" voltage="5V" schX={-4} />
      <ammeter
        name="IIN"
        color="#e05a00"
        graphDisplayName="IIN"
        connections={{
          pos: ".V1 > .pin1",
          neg: ".R_LOAD > .pin1",
        }}
      />
      <resistor name="R_LOAD" resistance="1k" schX={2} />
      <ammeter
        name="ILOAD"
        color="#8a35d7"
        graphDisplayName="ILOAD"
        connections={{
          pos: ".R_LOAD > .pin2",
          neg: ".V1 > .pin2",
        }}
      />
      <voltageprobe
        name="VIN"
        color="#315cff"
        connectsTo=".IIN > .pos"
        referenceTo=".V1 > .pin2"
        graphDisplayName="VIN"
      />
      <voltageprobe
        name="VOUT"
        color="#0a8f3c"
        connectsTo=".R_LOAD > .pin2"
        referenceTo=".V1 > .pin2"
        graphDisplayName="VOUT"
      />
      <analogsimulation
        name="multi channel scope"
        duration="4ms"
        timePerStep="1ms"
        spiceEngine="fake"
        graphIndependentAxes
      />
    </board>,
  )

  await circuit.renderUntilSettled()
  for (let attempt = 0; attempt < 5; attempt++) {
    const graphScopeTraceCount = circuit
      .getCircuitJson()
      .filter(isGraphScopeTrace).length
    if (graphScopeTraceCount === 4) break
    await Bun.sleep(100)
    await circuit.renderUntilSettled()
  }

  const circuitJson = circuit.getCircuitJson()
  expect(circuitJson.filter(isGraphScopeTrace)).toHaveLength(4)
  expect(
    circuitJson.filter((el) => el.type.startsWith("simulation_transient_")),
  ).toHaveLength(4)

  const simulationExperiment = circuitJson.find(
    (el) => el.type === "simulation_experiment",
  )
  expect(simulationExperiment).toBeDefined()
  if (!simulationExperiment) return

  await expect(circuitJson).toMatchSimulationSnapshot(import.meta.path)
}, 60000)
