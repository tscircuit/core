import { expect, test } from "bun:test"
import { cju } from "@tscircuit/circuit-json-util"
import { Circuit } from "lib"

test("<potentiometer /> forwards simWiperPosition, taper, and pinVariant to source_simple_potentiometer", async () => {
  const circuit = new Circuit()

  circuit.add(
    <board routingDisabled>
      <potentiometer
        name="RV1"
        maxResistance="10k"
        pinVariant="three_pin"
        simWiperPosition={0.25}
        taper="log"
      />
      <potentiometer
        name="RV2"
        maxResistance="50k"
        simWiperPosition={0}
        taper="linear"
      />
      <potentiometer
        name="RV3"
        maxResistance="100k"
        pinVariant="three_pin"
        simWiperPosition={1}
        taper="antilog"
      />
      <potentiometer name="RV4" maxResistance="20k" />
    </board>,
  )

  await circuit.renderUntilSettled()

  const circuitJson = circuit.getCircuitJson()
  const sourceComponents = cju(circuitJson).source_component

  const logPotentiometer = sourceComponents.getWhere({ name: "RV1" })
  expect(logPotentiometer).toMatchObject({
    ftype: "simple_potentiometer",
    max_resistance: 10000,
    pin_variant: "three_pin",
    sim_wiper_position: 0.25,
    taper: "log",
  })

  const zeroEndpointPotentiometer = sourceComponents.getWhere({ name: "RV2" })
  expect(zeroEndpointPotentiometer).toMatchObject({
    ftype: "simple_potentiometer",
    max_resistance: 50000,
    pin_variant: "two_pin",
    sim_wiper_position: 0,
    taper: "linear",
  })

  const fullScalePotentiometer = sourceComponents.getWhere({ name: "RV3" })
  expect(fullScalePotentiometer).toMatchObject({
    ftype: "simple_potentiometer",
    max_resistance: 100000,
    pin_variant: "three_pin",
    sim_wiper_position: 1,
    taper: "antilog",
  })

  const defaultPotentiometer = sourceComponents.getWhere({ name: "RV4" })
  expect(defaultPotentiometer).toMatchObject({
    ftype: "simple_potentiometer",
    max_resistance: 20000,
    pin_variant: "two_pin",
  })
  expect("sim_wiper_position" in (defaultPotentiometer ?? {})).toBe(false)
  expect("taper" in (defaultPotentiometer ?? {})).toBe(false)
})
