import { expect, test } from "bun:test"
import createNgspiceSpiceEngine from "@tscircuit/ngspice-spice-engine"
import { analog } from "lib"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test(
  "sweeps rotary switch position with analog.sweepparameter in ngspice operating-point simulation",
  async () => {
    const { circuit } = getTestFixture()
    circuit.setPlatform({
      spiceEngineMap: {
        ngspice: await createNgspiceSpiceEngine(),
      },
    })

    circuit.add(
      <board routingDisabled>
        <voltagesource name="V1" voltage="12V" schX={-6} schY={0} />
        <resistor name="RA_TOP" resistance="3k" schX={-3} schY={2} />
        <resistor name="RB_TOP" resistance="3k" schX={-3} schY={-2} />

        <rotaryswitch
          name="SW1"
          poles={2}
          positions={3}
          simPosition={1}
          schX={0}
          schY={0}
        />

        <resistor name="RA1" resistance="1k" schX={4} schY={2.5} />
        <resistor name="RA2" resistance="3k" schX={4} schY={1.5} />
        <resistor name="RA3" resistance="9k" schX={4} schY={0.5} />
        <resistor name="RB1" resistance="9k" schX={4} schY={-0.5} />
        <resistor name="RB2" resistance="3k" schX={4} schY={-1.5} />
        <resistor name="RB3" resistance="1k" schX={4} schY={-2.5} />

        <trace from=".V1 > .pin1" to=".RA_TOP > .pin1" />
        <trace from=".V1 > .pin1" to=".RB_TOP > .pin1" />

        <trace from=".RA_TOP > .pin2" to=".SW1 > .common1" />
        <trace from=".RB_TOP > .pin2" to=".SW1 > .common2" />

        <trace from=".SW1 > .p1_pos1" to=".RA1 > .pin1" />
        <trace from=".SW1 > .p1_pos2" to=".RA2 > .pin1" />
        <trace from=".SW1 > .p1_pos3" to=".RA3 > .pin1" />

        <trace from=".SW1 > .p2_pos1" to=".RB1 > .pin1" />
        <trace from=".SW1 > .p2_pos2" to=".RB2 > .pin1" />
        <trace from=".SW1 > .p2_pos3" to=".RB3 > .pin1" />

        <trace from=".RA1 > .pin2" to=".V1 > .pin2" schDisplayLabel="GND" />
        <trace from=".RA2 > .pin2" to=".V1 > .pin2" schDisplayLabel="GND" />
        <trace from=".RA3 > .pin2" to=".V1 > .pin2" schDisplayLabel="GND" />
        <trace from=".RB1 > .pin2" to=".V1 > .pin2" schDisplayLabel="GND" />
        <trace from=".RB2 > .pin2" to=".V1 > .pin2" schDisplayLabel="GND" />
        <trace from=".RB3 > .pin2" to=".V1 > .pin2" schDisplayLabel="GND" />

        <voltageprobe name="OUT_A" connectsTo=".SW1 > .common1" />
        <voltageprobe name="OUT_B" connectsTo=".SW1 > .common2" />

        <analog.dcoperatingpointsimulation
          name="rotary-position-sweep"
          spiceEngine="ngspice"
        >
          <analog.sweepparameter
            parameterType="position"
            switchRef=".SW1"
            values={[1, 2, 3]}
          />
        </analog.dcoperatingpointsimulation>
      </board>,
    )

    await circuit.renderUntilSettled()

    const sweeps = circuit.db.simulation_parameter_sweep.list()
    expect(sweeps).toHaveLength(1)
    expect(sweeps[0]).toMatchObject({
      parameter_type: "position",
      parameter_values: [1, 2, 3],
      parameter_unit: "",
    })

    const probes = circuit.db.simulation_voltage_probe.list()
    const probeA = probes.find((probe) => probe.name === "OUT_A")!
    const probeB = probes.find((probe) => probe.name === "OUT_B")!

    const opVoltages = circuit.db.simulation_dc_operating_point_voltage.list()
    const outAVoltages = opVoltages
      .filter(
        (res) =>
          res.simulation_voltage_probe_id ===
          probeA.simulation_voltage_probe_id,
      )
      .map((res) => Math.round(res.voltage * 100) / 100)
    const outBVoltages = opVoltages
      .filter(
        (res) =>
          res.simulation_voltage_probe_id ===
          probeB.simulation_voltage_probe_id,
      )
      .map((res) => Math.round(res.voltage * 100) / 100)

    expect(outAVoltages).toEqual([3, 6, 9])
    expect(outBVoltages).toEqual([9, 6, 3])
    expect(circuit.db.simulation_unknown_experiment_error.list()).toHaveLength(
      0,
    )
    await expect(circuit).toMatchSimulationSnapshot(import.meta.path)
  },
  { timeout: 20000 },
)
