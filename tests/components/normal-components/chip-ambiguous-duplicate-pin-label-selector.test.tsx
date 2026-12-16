import { expect, test } from "bun:test"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("duplicate numeric pin labels select only when unambiguous", async () => {
  const { circuit } = getTestFixture()
  circuit.add(
    <board width={10} height={10} routingDisabled>
      <chip
        name="U1"
        pinLabels={{ pin2: "VCC", pin4: "GND", pin8: "GND", pin16: "GND" }}
        footprint={
          <footprint>
            <smtpad
              portHints={["pin2"]}
              shape="rect"
              width={1}
              height={1}
              pcbY={2}
            />
            <smtpad
              portHints={["pin4"]}
              shape="rect"
              width={1}
              height={1}
              pcbY={1}
            />
            <smtpad
              portHints={["pin8"]}
              shape="rect"
              width={1}
              height={1}
              pcbY={0}
            />
            <smtpad
              portHints={["pin16"]}
              shape="rect"
              width={1}
              height={1}
              pcbY={-1}
            />
          </footprint>
        }
      />
    </board>,
  )
  await circuit.renderUntilSettled()

  expect(circuit.db.source_port.list()).toHaveLength(4)
  expect(circuit.selectOne(".U1 > .VCC", { type: "port" })).toBeTruthy()
  const pin4 = circuit.selectOne(".U1 > .pin4", { type: "port" })
  const pin8 = circuit.selectOne(".U1 > .pin8", { type: "port" })
  expect(pin4).toBeTruthy()
  expect(pin8).toBeTruthy()
  expect(pin4).not.toBe(pin8)
  expect(() => circuit.selectOne(".U1 > .GND", { type: "port" })).toThrow(
    'Ambiguous port ".U1 > .GND"; use a pin number: U1.pin4, U1.pin8, U1.pin16.',
  )
})
