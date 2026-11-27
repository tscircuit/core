import { expect, test } from "bun:test"
import createNgspiceSpiceEngine from "@tscircuit/ngspice-spice-engine"
import { getTestFixture } from "tests/fixtures/get-test-fixture"
import "tests/fixtures/simulation-matcher"

test.failing(
  "sine voltagesource connected through pos/neg drives an RC low-pass",
  async () => {
    const { circuit } = getTestFixture({
      platform: {
        spiceEngineMap: {
          ngspice: await createNgspiceSpiceEngine(),
        },
      },
    })
    circuit.pcbDisabled = true
    circuit.add(
      <board schMaxTraceDistance={10} routingDisabled>
        <voltagesource
          name="V_IN"
          voltage="1V"
          frequency="1kHz"
          waveShape="sinewave"
          schX={-3}
          schRotation={90}
          connections={{ pos: "net.VIN", neg: "net.GND" }}
        />
        <resistor
          name="R1"
          resistance="1k"
          connections={{ pin1: "net.VIN", pin2: "net.VOUT" }}
        />
        <capacitor
          name="C1"
          capacitance="100nF"
          schX={3}
          schRotation={90}
          connections={{ pin1: "net.VOUT", pin2: "net.GND" }}
        />
        <voltageprobe name="VIN" connectsTo="net.VIN" />
        <voltageprobe name="VOUT" connectsTo="net.VOUT" />
        <analogsimulation
          name="Expected: 1 V sine at 1 kHz, fc = 1.59 kHz, VOUT peak = 0.85 V"
          duration="3ms"
          timePerStep="10us"
          spiceEngine="ngspice"
        />
      </board>,
    )
    await circuit.renderUntilSettled()

    expect(circuit.db.source_trace_not_connected_error.list()).toEqual([])
    expect(circuit.db.simulation_unknown_experiment_error.list()).toEqual([])

    const graphs = circuit.db.simulation_transient_voltage_graph.list()
    const vin = graphs.find((graph) => graph.name === "VIN")!
    const vout = graphs.find((graph) => graph.name === "VOUT")!
    expect(Math.max(...vin.voltage_levels)).toBeCloseTo(1, 2)
    // |H| = 1 / sqrt(1 + (1kHz / 1.59kHz)^2) = 0.847
    expect(Math.max(...vout.voltage_levels)).toBeCloseTo(0.847, 1)
  },
  20_000,
)
