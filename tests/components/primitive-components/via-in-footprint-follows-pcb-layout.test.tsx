import { expect, test } from "bun:test"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

const ChipWithVia = (props: { pcbLeftEdgeX?: number }) => (
  <chip
    name="U1"
    {...props}
    footprint={
      <footprint>
        <smtpad
          portHints={["pin1"]}
          shape="rect"
          width="3mm"
          height="2mm"
          pcbX={0}
          pcbY={0}
        />
        <via
          fromLayer="top"
          toLayer="bottom"
          holeDiameter="0.3mm"
          outerDiameter="0.6mm"
          pcbX={1}
          pcbY={0.5}
        />
      </footprint>
    }
  />
)

const layouts = {
  "grid layout": (
    <group pcbGrid pcbGridCols={2} pcbGap="2mm">
      <ChipWithVia />
      <resistor name="R1" resistance="1k" footprint="2512" />
    </group>
  ),
  "pack layout": (
    <group pcbPack pcbGap="1mm">
      <chip name="U2" footprint="soic16" />
      <ChipWithVia />
    </group>
  ),
  "edge positioning": <ChipWithVia pcbLeftEdgeX={-12} />,
}

for (const [layoutName, layout] of Object.entries(layouts)) {
  test(`a via inside a footprint follows its chip through ${layoutName}`, async () => {
    const { circuit } = getTestFixture()
    circuit.add(
      <board width="30mm" height="30mm" routingDisabled schematicDisabled>
        {layout}
      </board>,
    )
    await circuit.renderUntilSettled()

    const { db } = circuit
    const chip = db.source_component.getWhere({ name: "U1" })!
    const pcbComponent = db.pcb_component.getWhere({
      source_component_id: chip.source_component_id,
    })!
    const [via] = db.pcb_via.list()

    // The layout has to move the chip for this test to be meaningful
    expect(
      Math.hypot(pcbComponent.center.x, pcbComponent.center.y),
    ).toBeGreaterThan(1)

    const angle = (pcbComponent.rotation * Math.PI) / 180
    expect(via.x - pcbComponent.center.x).toBeCloseTo(
      Math.cos(angle) - 0.5 * Math.sin(angle),
    )
    expect(via.y - pcbComponent.center.y).toBeCloseTo(
      Math.sin(angle) + 0.5 * Math.cos(angle),
    )

    // The layer ports are what traces connect to
    for (const portId of via.pcb_port_ids!) {
      const port = db.pcb_port.get(portId)!
      expect(port.x).toBeCloseTo(via.x)
      expect(port.y).toBeCloseTo(via.y)
    }
  })
}
