import { expect, test } from "bun:test"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("VoltageSource, CurrentSource, and Ammeter render PCB pads and ports when a footprint is provided", async () => {
  const { circuit } = getTestFixture()

  circuit.add(
    <board width={30} height={15} routingDisabled schematicDisabled>
      <voltagesource
        name="V1"
        voltage="5V"
        footprint="0402"
        pcbX={-8}
        pcbY={0}
      />
      <currentsource
        name="I1"
        current="1A"
        footprint="0402"
        pcbX={-2}
        pcbY={0}
      />
      <ammeter
        name="A1"
        footprint="0402"
        pcbX={4}
        pcbY={0}
        connections={{ pos: "net.A1_POS", neg: "net.A1_NEG" }}
      />
      <voltagesource name="V_CUSTOM" voltage="3.3V" pcbX={10} pcbY={0}>
        <footprint>
          <smtpad
            shape="rect"
            width={1}
            height={1}
            pcbX={-1}
            pcbY={0}
            portHints={["pin1"]}
          />
          <smtpad
            shape="rect"
            width={1}
            height={1}
            pcbX={1}
            pcbY={0}
            portHints={["pin2"]}
          />
        </footprint>
      </voltagesource>
      <voltagesource name="V_SIM" voltage="5V" />
      <currentsource name="I_SIM" current="1A" />
      <ammeter
        name="A_SIM"
        connections={{ pos: "net.ASIM_POS", neg: "net.ASIM_NEG" }}
      />
    </board>,
  )

  await circuit.renderUntilSettled()

  expect(
    circuit.db.source_failed_to_create_component_error.list(),
  ).toHaveLength(0)

  const getPcbComponent = (name: string) => {
    const src = circuit.db.source_component.list().find((c) => c.name === name)
    if (!src) return undefined
    return circuit.db.pcb_component
      .list()
      .find((c) => c.source_component_id === src.source_component_id)
  }

  for (const name of ["V1", "I1", "A1", "V_CUSTOM"]) {
    const pcbComp = getPcbComponent(name)
    expect(pcbComp, `${name} should create a pcb_component`).toBeDefined()
    const pads = circuit.db.pcb_smtpad.list({
      pcb_component_id: pcbComp!.pcb_component_id,
    })
    const ports = circuit.db.pcb_port.list({
      pcb_component_id: pcbComp!.pcb_component_id,
    })
    expect(pads, `${name} should render 2 pcb_smtpad elements`).toHaveLength(2)
    expect(ports, `${name} should render 2 pcb_port elements`).toHaveLength(2)
  }

  for (const name of ["V_SIM", "I_SIM", "A_SIM"]) {
    expect(
      getPcbComponent(name),
      `${name} without footprint should not create a pcb_component`,
    ).toBeUndefined()
  }
})
