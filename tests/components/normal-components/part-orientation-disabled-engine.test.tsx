import { expect, mock, test } from "bun:test"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("disabling part lookups preserves cached diode polarity for an assigned part", async () => {
  const findPart = mock(() => ({}))
  const fetchPartCircuitJson = mock(() => undefined)
  const { circuit } = getTestFixture({
    platform: {
      partsEngineDisabled: true,
      partsEngine: { findPart, fetchPartCircuitJson },
      localCacheEngine: {
        getItem(key) {
          if (key !== "part-orientation-analysis:v5:jlcpcb:C22452") return null
          return JSON.stringify({
            pin1_location: "bottomside_right",
            pin1_polarity: "anode",
          })
        },
        setItem() {},
      },
    },
  })
  circuit.add(
    <board width={16} height={9} routingDisabled>
      <diode
        name="D3"
        footprint="sod123"
        pinLabels={{ pin1: "cathode", pin2: "anode" }}
        supplierPartNumbers={{ jlcpcb: ["C22452"], pcbway: ["P123"] }}
      />
      <silkscreentext text="D3 pin 1 is K" pcbY={2.8} fontSize={0.65} />
      <silkscreentext text="JLCPCB pin 1 is A" pcbY={-2.8} fontSize={0.65} />
    </board>,
  )
  await circuit.renderUntilSettled()

  expect(findPart).not.toHaveBeenCalled()
  expect(fetchPartCircuitJson).not.toHaveBeenCalled()
  expect(circuit.db.pcb_component.list()[0].supplier_pin1_location_map).toEqual(
    {
      jlcpcb: "bottomside_right",
    },
  )
  const errors = circuit.db.source_component_misconfigured_error.list()
  expect(errors).toHaveLength(1)
  expect(errors[0].message).toContain("jlcpcb:C22452")
  expect(circuit).toMatchPcbSnapshot(import.meta.path)
})
