import { expect, test } from "bun:test"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("authored diode and SOT-23 pin-1 frames survive both layers at every quarter turn", async () => {
  const { circuit } = getTestFixture()
  const partPlacements = [
    {
      prefix: "U_T",
      footprint: "sot23",
      layer: "top" as const,
      pcbY: 10,
      expectedPin1Location: "leftside_top",
    },
    {
      prefix: "D_T",
      footprint: "sod123",
      layer: "top" as const,
      pcbY: 4,
      expectedPin1Location: "topside_left",
    },
    {
      prefix: "U_B",
      footprint: "sot23",
      layer: "bottom" as const,
      pcbY: -3,
      expectedPin1Location: "leftside_top",
    },
    {
      prefix: "D_B",
      footprint: "sod123",
      layer: "bottom" as const,
      pcbY: -9,
      expectedPin1Location: "topside_left",
    },
  ]
  circuit.add(
    <board width={52} height={34} routingDisabled schematicDisabled>
      <pcbnotetext
        text="Authored frames: SOT-23 leftside_top; diode topside_left"
        pcbY={15}
        fontSize={0.55}
      />
      <pcbnotetext
        text="Top SOT-23: 0 / 90 / 180 / 270 degrees"
        pcbY={12.5}
        fontSize={0.5}
      />
      <pcbnotetext
        text="Top diode: 0 / 90 / 180 / 270 degrees"
        pcbY={6.5}
        fontSize={0.5}
      />
      <pcbnotetext
        text="Bottom SOT-23: 0 / 90 / 180 / 270 degrees"
        pcbY={-0.5}
        fontSize={0.5}
      />
      <pcbnotetext
        text="Bottom diode: 0 / 90 / 180 / 270 degrees"
        pcbY={-6.5}
        fontSize={0.5}
      />
      {partPlacements.flatMap((placement) =>
        [0, 90, 180, 270].map((ccwRotationDegrees, column) => (
          <chip
            key={`${placement.prefix}${ccwRotationDegrees}`}
            name={`${placement.prefix}${ccwRotationDegrees}`}
            footprint={placement.footprint}
            layer={placement.layer}
            pcbRotation={ccwRotationDegrees}
            pcbX={-18 + column * 12}
            pcbY={placement.pcbY}
          />
        )),
      )}
    </board>,
  )
  await circuit.renderUntilSettled()
  const pcbComponents = circuit.db.pcb_component.list()
  expect(pcbComponents).toHaveLength(16)
  for (const placement of partPlacements) {
    for (const ccwRotationDegrees of [0, 90, 180, 270]) {
      const source = circuit.db.source_component.getWhere({
        name: `${placement.prefix}${ccwRotationDegrees}`,
      })!
      const pcbComponent = circuit.db.pcb_component.getWhere({
        source_component_id: source.source_component_id,
      })!
      expect(pcbComponent.pin1_location).toBe(placement.expectedPin1Location)
    }
  }
  await expect(circuit).toMatchPcbSnapshot(import.meta.path, {
    width: 1200,
    height: 800,
    showPinNumbers: true,
    showCourtyards: false,
  })
})
