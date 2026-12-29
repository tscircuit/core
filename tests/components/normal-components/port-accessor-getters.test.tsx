import { expect, test } from "bun:test"
import type {
  Ammeter,
  CurrentSource,
  OpAmp,
  PowerSource,
  VoltageSource,
} from "lib/components"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("OpAmp, VoltageSource, CurrentSource, and Ammeter work with custom React symbols", async () => {
  const { circuit } = getTestFixture()

  circuit.add(
    <board width={30} height={15} routingDisabled>
      <opamp
        name="U1"
        symbol={
          <symbol>
            <port name="non_inverting_input" pinNumber={1} schX={-1} schY={1} />
            <port name="inverting_input" pinNumber={2} schX={-1} schY={0} />
            <port name="output" pinNumber={3} schX={1} schY={0} />
            <port name="positive_supply" pinNumber={4} schX={0} schY={1} />
            <port name="negative_supply" pinNumber={5} schX={0} schY={-1} />
          </symbol>
        }
      />
      <voltagesource
        name="V1"
        voltage="5V"
        symbol={
          <symbol>
            <port name="terminal1" pinNumber={1} schX={-1} schY={0} />
            <port name="terminal2" pinNumber={2} schX={1} schY={0} />
          </symbol>
        }
      />
      <currentsource
        name="I1"
        current="1A"
        symbol={
          <symbol>
            <port name="pos" pinNumber={1} schX={-1} schY={0} />
            <port name="neg" pinNumber={2} schX={1} schY={0} />
          </symbol>
        }
      />
      <ammeter
        name="A1"
        connections={{ pos: "net.A_POS", neg: "net.A_NEG" }}
        symbol={
          <symbol>
            <port name="pos" pinNumber={1} schX={-1} schY={0} />
            <port name="neg" pinNumber={2} schX={1} schY={0} />
          </symbol>
        }
      />
    </board>,
  )

  await circuit.renderUntilSettled()

  expect(
    circuit.db.source_failed_to_create_component_error.list(),
  ).toHaveLength(0)

  const u1 = circuit.selectOne(".U1") as OpAmp
  const v1 = circuit.selectOne(".V1") as VoltageSource
  const i1 = circuit.selectOne(".I1") as CurrentSource
  const a1 = circuit.selectOne(".A1") as Ammeter

  const accessors = [
    ["U1.inverting_input", u1.inverting_input],
    ["U1.non_inverting_input", u1.non_inverting_input],
    ["U1.output", u1.output],
    ["U1.positive_supply", u1.positive_supply],
    ["U1.negative_supply", u1.negative_supply],
    ["V1.terminal1", v1.terminal1],
    ["V1.terminal2", v1.terminal2],
    ["I1.pos", i1.pos],
    ["I1.neg", i1.neg],
    ["A1.pos", a1.pos],
    ["A1.neg", a1.neg],
  ] as const

  for (const [label, port] of accessors) {
    expect(port, `${label} should be defined`).toBeDefined()
    expect(port.componentName, `${label} should be a Port`).toBe("Port")
    expect(
      port.source_port_id,
      `${label} should have a source_port_id`,
    ).toBeDefined()
  }
})

test("OpAmp, VoltageSource, CurrentSource, Ammeter, and PowerSource expose live port getters with default symbols", async () => {
  const { circuit } = getTestFixture()

  circuit.add(
    <board width={30} height={15} routingDisabled schematicDisabled>
      <opamp name="U1" />
      <voltagesource name="V1" voltage="5V" />
      <currentsource name="I1" current="1A" />
      <ammeter name="A1" connections={{ pos: "net.A_POS", neg: "net.A_NEG" }} />
      <powersource name="PS1" voltage="5V" />
    </board>,
  )

  await circuit.renderUntilSettled()

  const u1 = circuit.selectOne(".U1") as OpAmp
  const v1 = circuit.selectOne(".V1") as VoltageSource
  const i1 = circuit.selectOne(".I1") as CurrentSource
  const a1 = circuit.selectOne(".A1") as Ammeter
  const ps1 = circuit.selectOne(".PS1") as PowerSource

  const accessors = [
    ["U1.inverting_input", u1.inverting_input],
    ["U1.non_inverting_input", u1.non_inverting_input],
    ["U1.output", u1.output],
    ["U1.positive_supply", u1.positive_supply],
    ["U1.negative_supply", u1.negative_supply],
    ["V1.terminal1", v1.terminal1],
    ["V1.terminal2", v1.terminal2],
    ["I1.pos", i1.pos],
    ["I1.neg", i1.neg],
    ["A1.pos", a1.pos],
    ["A1.neg", a1.neg],
    ["PS1.pos", ps1.pos],
    ["PS1.positive", ps1.positive],
    ["PS1.neg", ps1.neg],
    ["PS1.negative", ps1.negative],
  ] as const

  for (const [label, port] of accessors) {
    expect(port, `${label} should be defined`).toBeDefined()
    expect(port.componentName, `${label} should be a Port`).toBe("Port")
    expect(
      port.source_port_id,
      `${label} should have a source_port_id`,
    ).toBeDefined()
  }
})
