import { expect, test } from "bun:test"
import type { SourceComponentBase } from "circuit-json"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

type RotarySourceRecord = SourceComponentBase & {
  poles?: number
  positions?: number
}

test("renders multi-pole and single-pole rotary switches on schematic with SW_Rotary_NxM numbering and noConnect", async () => {
  const { circuit } = getTestFixture()
  circuit.pcbDisabled = true

  circuit.add(
    <board>
      <schematictext
        text="Rotary switches: 4x3 ganged selector and 1x4 single-pole selector"
        schY={3.2}
        fontSize={0.2}
      />
      <rotaryswitch
        name="SW1"
        poles={4}
        positions={3}
        mpn="SR2611F-0403"
        schX={-3.2}
        schY={0}
        pinLabels={{
          pin13: "AUDIO_IN",
          pin1: "TAP_1",
        }}
        noConnect={[
          "p2_pos1",
          "p2_pos2",
          "p2_pos3",
          "common2",
          "p3_pos1",
          "p3_pos2",
          "p3_pos3",
          "common3",
          "p4_pos1",
          "p4_pos2",
          "p4_pos3",
          "common4",
        ]}
        connections={{
          AUDIO_IN: "net.AUDIO_IN",
          TAP_1: "net.GAIN_LOW",
          p1_pos2: "net.GAIN_MID",
          p1_pos3: "net.GAIN_HIGH",
        }}
      />
      <rotaryswitch
        name="SW2"
        positions={4}
        schX={3.2}
        schY={0.6}
        schRotation={180}
        noConnect={["pos3", "pos4"]}
        connections={{
          common: "net.MUX_COM",
          pos1: "net.CH_A",
          pos2: "net.CH_B",
        }}
      />
      <rotaryswitch
        name="SW3"
        positions={3}
        schX={3.2}
        schY={-1.8}
        schRotation={90}
        noConnect={["throw2", "throw3"]}
        connections={{
          pole: "net.RANGE_COM",
          throw1: "net.RANGE_1",
        }}
      />
    </board>,
  )

  await circuit.renderUntilSettled()

  const sw1: RotarySourceRecord | null = circuit.db.source_component.getWhere({
    name: "SW1",
  })
  expect(sw1?.ftype).toBe("simple_rotary_switch")
  expect(sw1?.poles).toBe(4)
  expect(sw1?.positions).toBe(3)
  expect(sw1?.manufacturer_part_number).toBe("SR2611F-0403")

  const sw1Ports = circuit.db.source_port.list({
    source_component_id: sw1!.source_component_id,
  })
  expect(
    sw1Ports
      .map((port) => port.pin_number)
      .sort((first, second) => (first ?? 0) - (second ?? 0)),
  ).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16])

  expect(
    sw1Ports
      .filter((port) => port.do_not_connect)
      .map((port) => port.pin_number)
      .sort((first, second) => (first ?? 0) - (second ?? 0)),
  ).toEqual([4, 5, 6, 7, 8, 9, 10, 11, 12, 14, 15, 16])

  const sw2: RotarySourceRecord | null = circuit.db.source_component.getWhere({
    name: "SW2",
  })
  expect(sw2?.poles).toBe(1)
  expect(sw2?.positions).toBe(4)

  expect(circuit.db.source_trace_not_connected_error.list()).toHaveLength(0)
  expect(circuit.db.source_pin_missing_trace_warning.list()).toHaveLength(0)

  await expect(circuit).toMatchSchematicSnapshot(import.meta.path)
})
