import { expect, test } from "bun:test"
import type { AnyCircuitElement } from "circuit-json"
import type { Capacitor } from "lib/components/normal-components/Capacitor"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

const reversedKicadCapacitorFootprint: AnyCircuitElement[] = [
  {
    type: "source_component",
    source_component_id: "source_component_c1",
    name: "C1",
    ftype: "simple_capacitor",
    capacitance: 1e-5,
  },
  {
    type: "source_port",
    source_port_id: "source_port_c1_k",
    source_component_id: "source_component_c1",
    name: "cathode",
    pin_number: 1,
    port_hints: ["K", "cathode", "neg"],
  },
  {
    type: "source_port",
    source_port_id: "source_port_c1_a",
    source_component_id: "source_component_c1",
    name: "anode",
    pin_number: 2,
    port_hints: ["A", "anode", "pos"],
  },
  {
    type: "pcb_component",
    pcb_component_id: "pcb_component_c1",
    center: { x: 0, y: 0 },
    layer: "top",
    rotation: 0,
    width: 4.7,
    height: 2.3,
    obstructs_within_bounds: true,
    source_component_id: "source_component_c1",
  },
  {
    type: "pcb_smtpad",
    pcb_smtpad_id: "pcb_smtpad_c1_k",
    pcb_component_id: "pcb_component_c1",
    x: -1.65,
    y: 0,
    width: 0.9,
    height: 1.2,
    layer: "top",
    port_hints: ["1"],
    shape: "rect",
  },
  {
    type: "pcb_smtpad",
    pcb_smtpad_id: "pcb_smtpad_c1_a",
    pcb_component_id: "pcb_component_c1",
    x: 1.65,
    y: 0,
    width: 0.9,
    height: 1.2,
    layer: "top",
    port_hints: ["2"],
    shape: "rect",
  },
  {
    type: "pcb_silkscreen_path",
    pcb_silkscreen_path_id: "pcb_silkscreen_path_c1_bar",
    pcb_component_id: "pcb_component_c1",
    layer: "top",
    route: [
      { x: -2.35, y: 1 },
      { x: -2.35, y: -1 },
    ],
    stroke_width: 0.12,
  },
]

test("capacitor respects imported KiCad footprint polarity without shorting terminals", async () => {
  const { circuit } = getTestFixture({
    platform: {
      footprintLibraryMap: {
        kicad: async () => ({
          footprintCircuitJson: reversedKicadCapacitorFootprint,
        }),
      },
    },
  })

  circuit.add(
    <board width="12mm" height="8mm">
      <pcbnotetext
        text="Imported KiCad cap: pin1=neg (left), pin2=pos (right)"
        pcbX={0}
        pcbY={-2.8}
        fontSize={0.4}
      />
      <capacitor
        name="C1"
        capacitance="10uF"
        polarized
        footprint="kicad:Capacitor_SMD/CP_Reversed"
      />
      <testpoint
        name="POS"
        footprintVariant="pad"
        padShape="circle"
        padDiameter="0.7mm"
        pcbX={-3.5}
        pcbY={2.2}
      />
      <testpoint
        name="NEG"
        footprintVariant="pad"
        padShape="circle"
        padDiameter="0.7mm"
        pcbX={3.5}
        pcbY={2.2}
      />
      <trace from=".POS > .pin1" to=".C1 > .pos" pcbStraightLine />
      <trace from=".NEG > .pin1" to=".C1 > .neg" pcbStraightLine />
    </board>,
  )

  await circuit.renderUntilSettled()

  const capacitor = circuit.selectOne(".C1") as Capacitor
  expect(capacitor.cathode.props.pinNumber).toBe(1)
  expect(capacitor.neg.props.pinNumber).toBe(1)
  expect(capacitor.anode.props.pinNumber).toBe(2)
  expect(capacitor.pos.props.pinNumber).toBe(2)

  const c1Source = circuit.db.source_component.getWhere({ name: "C1" })!
  const sourcePorts = circuit.db.source_port.list({
    source_component_id: c1Source.source_component_id,
  })
  const pin1Port = sourcePorts.find((p) => p.pin_number === 1)!
  const pin2Port = sourcePorts.find((p) => p.pin_number === 2)!
  expect(pin1Port.port_hints).toContain("neg")
  expect(pin1Port.port_hints).toContain("cathode")
  expect(pin1Port.port_hints).not.toContain("pos")
  expect(pin2Port.port_hints).toContain("pos")
  expect(pin2Port.port_hints).toContain("anode")
  expect(pin2Port.port_hints).not.toContain("neg")

  const posPcbPort = circuit.db.pcb_port.getWhere({
    source_port_id: pin2Port.source_port_id,
  })!
  const negPcbPort = circuit.db.pcb_port.getWhere({
    source_port_id: pin1Port.source_port_id,
  })!
  expect(posPcbPort.x).toBeCloseTo(1.65)
  expect(negPcbPort.x).toBeCloseTo(-1.65)

  const traces = circuit.db.source_trace.list()
  expect(traces).toHaveLength(2)
  const connectedC1PortIds = traces.flatMap((t) =>
    t.connected_source_port_ids.filter(
      (id) => id === pin1Port.source_port_id || id === pin2Port.source_port_id,
    ),
  )
  expect(new Set(connectedC1PortIds)).toEqual(
    new Set([pin1Port.source_port_id, pin2Port.source_port_id]),
  )

  expect(circuit).toMatchPcbSnapshot(import.meta.path)
})
