import { expect, test } from "bun:test"
import type { Diode } from "lib/components/normal-components/Diode"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("diode and led child footprint port hints override default polarity without shorting", async () => {
  const { circuit } = getTestFixture()

  circuit.add(
    <board width="14mm" height="10mm">
      <pcbnotetext
        text="Child footprint: D1 pin1=cathode (left), pin2=anode (right); LED1 uses A/K"
        pcbX={0}
        pcbY={-4.1}
        fontSize={0.35}
      />
      <diode name="D1" pcbY={0.5}>
        <footprint>
          <smtpad
            shape="rect"
            width="1mm"
            height="1.2mm"
            pcbX={-1.5}
            pcbY={0}
            portHints={["1", "cathode"]}
          />
          <smtpad
            shape="rect"
            width="1mm"
            height="1.2mm"
            pcbX={1.5}
            pcbY={0}
            portHints={["2", "anode"]}
          />
          <silkscreenpath
            route={[
              { x: -2.3, y: 0.9 },
              { x: -2.3, y: -0.9 },
            ]}
          />
        </footprint>
      </diode>
      <testpoint
        name="POS"
        footprintVariant="pad"
        padShape="circle"
        padDiameter="0.7mm"
        pcbX={-3.5}
        pcbY={3.2}
      />
      <testpoint
        name="NEG"
        footprintVariant="pad"
        padShape="circle"
        padDiameter="0.7mm"
        pcbX={3.5}
        pcbY={3.2}
      />
      <trace from=".POS > .pin1" to=".D1 > .anode" pcbStraightLine />
      <trace from=".NEG > .pin1" to=".D1 > .cathode" pcbStraightLine />
      <led name="LED1" pcbY={-2.2}>
        <footprint>
          <smtpad
            shape="rect"
            width="0.8mm"
            height="0.8mm"
            pcbX={-1}
            pcbY={0}
            portHints={["A"]}
          />
          <smtpad
            shape="rect"
            width="0.8mm"
            height="0.8mm"
            pcbX={1}
            pcbY={0}
            portHints={["K"]}
          />
        </footprint>
      </led>
    </board>,
  )

  await circuit.renderUntilSettled()

  const diode = circuit.selectOne(".D1") as Diode
  expect(diode.cathode.props.pinNumber).toBe(1)
  expect(diode.anode.props.pinNumber).toBe(2)

  const d1Source = circuit.db.source_component.getWhere({ name: "D1" })!
  const d1Ports = circuit.db.source_port.list({
    source_component_id: d1Source.source_component_id,
  })
  const pin1Port = d1Ports.find((p) => p.pin_number === 1)!
  const pin2Port = d1Ports.find((p) => p.pin_number === 2)!
  expect(pin1Port.port_hints).toContain("cathode")
  expect(pin1Port.port_hints).not.toContain("anode")
  expect(pin2Port.port_hints).toContain("anode")
  expect(pin2Port.port_hints).not.toContain("cathode")

  const d1TracePortIds = circuit.db.source_trace
    .list()
    .flatMap((t) =>
      t.connected_source_port_ids.filter(
        (id) =>
          id === pin1Port.source_port_id || id === pin2Port.source_port_id,
      ),
    )
  expect(new Set(d1TracePortIds)).toEqual(
    new Set([pin1Port.source_port_id, pin2Port.source_port_id]),
  )

  expect(circuit.selectOne(".LED1 > .A")).toBeTruthy()
  expect(circuit.selectOne(".LED1 > .K")).toBeTruthy()
  expect(circuit.selectOne(".LED1 > .anode")).toBeNull()
  expect(circuit.selectOne(".LED1 > .cathode")).toBeNull()

  expect(circuit).toMatchPcbSnapshot(import.meta.path)
})
