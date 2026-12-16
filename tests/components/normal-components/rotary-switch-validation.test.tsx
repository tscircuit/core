import { expect, test } from "bun:test"
import type { SimulationSwitch } from "circuit-json"
import { RotarySwitch } from "lib"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

type RotarySimulationSwitchRecord = SimulationSwitch & {
  selected_position?: number
}

test("validates rotary switch simulation props and rejects out-of-range positions", async () => {
  const { circuit } = getTestFixture()
  circuit.pcbDisabled = true

  circuit.add(
    <board>
      <rotaryswitch name="SW1" poles={2} positions={6} simPosition={4} />
      <rotaryswitch name="SW2" positions={3} />
    </board>,
  )

  await circuit.renderUntilSettled()

  const simSwitches: RotarySimulationSwitchRecord[] =
    circuit.db.simulation_switch.list()
  expect(simSwitches).toHaveLength(1)
  expect(simSwitches[0]?.selected_position).toBe(4)

  expect(circuit.db.source_refdes_convention_warning.list()).toHaveLength(0)

  expect(
    () =>
      new RotarySwitch({
        name: "SW_BAD",
        poles: 2,
        positions: 3,
        simPosition: 5,
      }),
  ).toThrow()

  expect(
    () =>
      new RotarySwitch({
        name: "SW_BAD_POS",
        positions: 1,
      }),
  ).toThrow()
})
