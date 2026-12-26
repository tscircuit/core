import { expect, test } from "bun:test"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("bounded pcbPack outside rotated courtyard handles all quarter turns on both layers", async () => {
  const layers = ["top", "bottom"] as const
  const rotations = [0, 90, 180, 270] as const

  for (const layer of layers) {
    for (const rotation of rotations) {
      const { circuit } = getTestFixture()

      // Place U1 so its rotated non-square courtyard protrudes into G, while
      // U2 sits adjacent along X so an unrotated phantom 10x2 box at 90/270
      // would intrude across G's narrow width and block packing.
      circuit.add(
        <board width="50mm" height="40mm" routingDisabled>
          <chip
            name="U1"
            pcbX={0}
            pcbY={4.5}
            pcbRotation={rotation}
            layer={layer}
            footprint={
              <footprint>
                <smtpad
                  shape="rect"
                  pcbX={-2.5}
                  pcbY={0.5}
                  width="1mm"
                  height="1mm"
                  portHints={["pin1"]}
                />
                <smtpad
                  shape="rect"
                  pcbX={5.5}
                  pcbY={0.5}
                  width="1mm"
                  height="1mm"
                  portHints={["pin2"]}
                />
                <courtyardrect
                  pcbX={1.5}
                  pcbY={0.5}
                  width="10mm"
                  height="2mm"
                />
              </footprint>
            }
          />
          <chip
            name="U2"
            pcbX={8.5}
            pcbY={0}
            pcbRotation={rotation}
            layer={layer}
            footprint={
              <footprint>
                <smtpad
                  shape="rect"
                  pcbX={-4}
                  pcbY={0}
                  width="1mm"
                  height="1mm"
                  portHints={["pin1"]}
                />
                <smtpad
                  shape="rect"
                  pcbX={4}
                  pcbY={0}
                  width="1mm"
                  height="1mm"
                  portHints={["pin2"]}
                />
                <courtyardrect pcbX={0} pcbY={0} width="10mm" height="2mm" />
              </footprint>
            }
          />
          <group name="G" pcbPack pcbX={0} pcbY={0} width="14mm" height="10mm">
            <resistor
              name="R1"
              resistance="1k"
              footprint="0603"
              layer={layer}
            />
            <resistor
              name="R2"
              resistance="1k"
              footprint="0603"
              layer={layer}
            />
            <resistor
              name="R3"
              resistance="1k"
              footprint="0603"
              layer={layer}
            />
            <resistor
              name="R4"
              resistance="1k"
              footprint="0603"
              layer={layer}
            />
          </group>
        </board>,
      )

      await circuit.renderUntilSettled()
      const circuitJson = circuit.getCircuitJson()
      const errors = circuitJson.filter((element) =>
        element.type.endsWith("_error"),
      )
      expect(errors).toEqual([])

      // Verify emitted pad bounds of U1 match the rotated courtyard orientation
      // and that every packed resistor avoids U1's emitted pad span.
      const sourceU1 = circuit.db.source_component.getWhere({ name: "U1" })
      expect(sourceU1).toBeDefined()
      const pcbU1 = circuit.db.pcb_component.getWhere({
        source_component_id: sourceU1!.source_component_id,
      })
      expect(pcbU1).toBeDefined()

      const u1Pads = circuit.db.pcb_smtpad
        .list({ pcb_component_id: pcbU1!.pcb_component_id })
        .filter((pad) => pad.shape === "rect")
      expect(u1Pads).toHaveLength(2)

      const u1PadMinX = Math.min(...u1Pads.map((pad) => pad.x - 1))
      const u1PadMaxX = Math.max(...u1Pads.map((pad) => pad.x + 1))
      const u1PadMinY = Math.min(...u1Pads.map((pad) => pad.y - 1))
      const u1PadMaxY = Math.max(...u1Pads.map((pad) => pad.y + 1))

      const packedResistors = circuit.db.pcb_component
        .list()
        .filter(
          (element) =>
            element.pcb_component_id !== pcbU1!.pcb_component_id &&
            element.position_mode === "packed",
        )
      expect(packedResistors).toHaveLength(4)

      for (const resistor of packedResistors) {
        const resMinX = resistor.center.x - resistor.width / 2
        const resMaxX = resistor.center.x + resistor.width / 2
        const resMinY = resistor.center.y - resistor.height / 2
        const resMaxY = resistor.center.y + resistor.height / 2
        const overlapsU1 =
          resMinX < u1PadMaxX &&
          resMaxX > u1PadMinX &&
          resMinY < u1PadMaxY &&
          resMaxY > u1PadMinY
        expect(overlapsU1).toBe(false)
      }
    }
  }
})
