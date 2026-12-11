import { expect, test } from "bun:test"
import { getTestFixture } from "tests/fixtures/get-test-fixture"
import { renderToCircuitJson } from "tests/fixtures/renderToCircuitJson"

test("subcircuit circuit JSON inflates simple_potentiometer components with simulation props", async () => {
  const subcircuitCircuitJson = await renderToCircuitJson(
    <board width="12mm" height="10mm">
      <potentiometer
        name="RV1"
        maxResistance="10k"
        pinVariant="three_pin"
        simWiperPosition={0.25}
        taper="log"
        pcbX={-2}
        pcbY={0}
        footprint={
          <footprint>
            <smtpad
              portHints={["pin1"]}
              pcbX={-1.5}
              pcbY={0}
              width="0.8mm"
              height="0.8mm"
              shape="rect"
            />
            <smtpad
              portHints={["pin2"]}
              pcbX={0}
              pcbY={0}
              width="0.8mm"
              height="0.8mm"
              shape="rect"
            />
            <smtpad
              portHints={["pin3"]}
              pcbX={1.5}
              pcbY={0}
              width="0.8mm"
              height="0.8mm"
              shape="rect"
            />
          </footprint>
        }
      />
      <potentiometer
        name="RV2"
        maxResistance="5k"
        pcbX={3}
        pcbY={0}
        footprint="0603"
      />
    </board>,
  )

  const { circuit } = getTestFixture()
  circuit.add(
    <board width="20mm" height="16mm" routingDisabled>
      <subcircuit name="S1" circuitJson={subcircuitCircuitJson} />
    </board>,
  )

  await circuit.renderUntilSettled()

  const inflatedThreePinPot = circuit.db.source_component.getWhere({
    name: "RV1",
  })
  expect(inflatedThreePinPot).toMatchObject({
    ftype: "simple_potentiometer",
    max_resistance: 10000,
    pin_variant: "three_pin",
    sim_wiper_position: 0.25,
    taper: "log",
  })
  expect(
    circuit.db.source_port.list({
      source_component_id: inflatedThreePinPot?.source_component_id,
    }),
  ).toHaveLength(3)

  const inflatedTwoPinPot = circuit.db.source_component.getWhere({
    name: "RV2",
  })
  expect(inflatedTwoPinPot).toMatchObject({
    ftype: "simple_potentiometer",
    max_resistance: 5000,
    pin_variant: "two_pin",
  })
  expect("sim_wiper_position" in (inflatedTwoPinPot ?? {})).toBe(false)
  expect("taper" in (inflatedTwoPinPot ?? {})).toBe(false)
  expect(
    circuit.db.source_port.list({
      source_component_id: inflatedTwoPinPot?.source_component_id,
    }),
  ).toHaveLength(2)
})
