import { expect, test } from "bun:test"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("authored diode and SOT-23 pin-1 frames survive both layers at every quarter turn", async () => {
  const { circuit } = getTestFixture()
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
      {[
        { prefix: "U_T", footprint: "sot23", layer: "top" as const, pcbY: 10 },
        { prefix: "D_T", footprint: "sod123", layer: "top" as const, pcbY: 4 },
        {
          prefix: "U_B",
          footprint: "sot23",
          layer: "bottom" as const,
          pcbY: -3,
        },
        {
          prefix: "D_B",
          footprint: "sod123",
          layer: "bottom" as const,
          pcbY: -9,
        },
      ].flatMap((placement) =>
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
  for (const pcbComponent of pcbComponents) {
    const source = circuit.db.source_component.get(
      pcbComponent.source_component_id,
    )!
    if (source.name.startsWith("D_")) {
      expect(pcbComponent.pin1_location).toBe("topside_left")
    } else {
      expect(pcbComponent.pin1_location).toBe("leftside_top")
    }
  }
  await expect(circuit).toMatchPcbSnapshot(import.meta.path, {
    width: 1200,
    height: 800,
    showPinNumbers: true,
    showCourtyards: false,
  })
})
