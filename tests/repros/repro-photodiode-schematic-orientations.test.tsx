import { expect, test } from "bun:test"
import type { Port } from "lib/components/primitive-components/Port"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("photodiode schOrientation pos_right and pos_bottom keep the anode on the unrotated side", () => {
  const { circuit } = getTestFixture()

  circuit.add(
    <board routingDisabled>
      <diode
        photo
        name="D_POS_LEFT"
        schX={-3}
        schY={3}
        schOrientation="pos_left"
      />
      <schematictext
        text="pos_left: anode left"
        fontSize={0.25}
        schX={-3}
        schY={1.5}
      />

      <diode
        photo
        name="D_POS_RIGHT"
        schX={3}
        schY={3}
        schOrientation="pos_right"
      />
      <schematictext
        text="pos_right: anode right"
        fontSize={0.25}
        schX={3}
        schY={1.5}
      />

      <diode
        photo
        name="D_POS_TOP"
        schX={-3}
        schY={-2}
        schOrientation="pos_top"
      />
      <schematictext
        text="pos_top: anode top"
        fontSize={0.25}
        schX={-3}
        schY={-3.5}
      />

      <diode
        photo
        name="D_POS_BOTTOM"
        schX={3}
        schY={-2}
        schOrientation="pos_bottom"
      />
      <schematictext
        text="pos_bottom: anode bottom"
        fontSize={0.25}
        schX={3}
        schY={-3.5}
      />
    </board>,
  )

  circuit.render()

  const getPortCenter = (selector: string) =>
    circuit.db.schematic_port.get(
      (circuit.selectOne(selector) as Port).schematic_port_id!,
    )!.center

  // pos_right should put the anode right of the cathode; it stays on the left
  expect(getPortCenter(".D_POS_RIGHT > .anode").x).toBeLessThan(
    getPortCenter(".D_POS_RIGHT > .cathode").x,
  )
  // pos_bottom should put the anode below the cathode; it stays on top
  expect(getPortCenter(".D_POS_BOTTOM > .anode").y).toBeGreaterThan(
    getPortCenter(".D_POS_BOTTOM > .cathode").y,
  )

  expect(circuit).toMatchSchematicSnapshot(import.meta.path)
})
