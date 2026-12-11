import { expect, test } from "bun:test"
import type { SimulationSwitch, SourceComponentBase } from "circuit-json"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

type RotarySourceRecord = SourceComponentBase & {
  poles?: number
  positions?: number
}

type RotarySimulationSwitchRecord = SimulationSwitch & {
  selected_position?: number
}

test("rotary switches retain poles, positions, ports, footprint, and simulation position when inflated in subcircuit", async () => {
  const { circuit: original } = getTestFixture()
  original.add(
    <board width={26} height={18} routingDisabled>
      <group name="SELECTOR_DECK" pcbX={-2} pcbY={1}>
        <rotaryswitch
          name="SW1"
          poles={2}
          positions={3}
          mpn="SR2611F-0203"
          simPosition={2}
          footprint="pinrow8"
          pcbX={2}
          pcbY={0}
          pinLabels={{
            pin7: "AUDIO_IN_L",
            pin8: "AUDIO_IN_R",
          }}
          noConnect={["p1_pos3", "p2_pos3"]}
        />
      </group>
    </board>,
  )
  await original.renderUntilSettled()
  const sourceJson = original.getCircuitJson()

  const { circuit: imported } = getTestFixture()
  imported.add(
    <board width={26} height={18} routingDisabled>
      <subcircuit name="INPUT_MODULE" circuitJson={sourceJson} />
    </board>,
  )
  await imported.renderUntilSettled()

  const afterComp: RotarySourceRecord | null =
    imported.db.source_component.getWhere({ name: "SW1" })
  expect(afterComp?.ftype).toBe("simple_rotary_switch")
  expect(afterComp?.poles).toBe(2)
  expect(afterComp?.positions).toBe(3)
  expect(afterComp?.manufacturer_part_number).toBe("SR2611F-0203")

  const afterPorts = imported.db.source_port.list({
    source_component_id: afterComp!.source_component_id,
  })
  expect(
    afterPorts
      .map((port) => port.pin_number)
      .sort((first, second) => (first ?? 0) - (second ?? 0)),
  ).toEqual([1, 2, 3, 4, 5, 6, 7, 8])

  expect(
    afterPorts
      .filter((port) => port.do_not_connect)
      .map((port) => port.pin_number)
      .sort((first, second) => (first ?? 0) - (second ?? 0)),
  ).toEqual([3, 6])

  const afterSimSwitch: RotarySimulationSwitchRecord | null =
    imported.db.simulation_switch.getWhere({
      source_component_id: afterComp!.source_component_id,
    })
  expect(afterSimSwitch?.selected_position).toBe(2)
  expect(imported.db.pcb_plated_hole.list()).toHaveLength(8)

  await expect(imported).toMatchPcbSnapshot(import.meta.path)
  await expect(imported).toMatchSchematicSnapshot(import.meta.path)
})
