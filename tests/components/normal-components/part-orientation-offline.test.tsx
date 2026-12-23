import { expect, test } from "bun:test"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("a render without a parts engine reuses only the cached supplier pin 1", async () => {
  const cache = new Map([
    [
      "part-orientation-analysis:v5:jlcpcb:C20634976",
      JSON.stringify({
        pin1_location: "rightside_bottom",
        pin1_polarity: null,
      }),
    ],
  ])
  const { circuit } = getTestFixture({
    platform: {
      localCacheEngine: {
        getItem: async (key) => cache.get(key) ?? null,
        setItem: (key, value) => {
          cache.set(key, value)
        },
      },
    },
  })
  circuit.add(
    <board width={16} height={9} routingDisabled>
      <chip
        name="Q2"
        footprint="sot23"
        pcbX={-4}
        supplierPartNumbers={{ jlcpcb: ["C20634976"], pcbway: ["C20634976"] }}
      />
      <chip
        name="Q3"
        footprint="sot23"
        pcbX={4}
        supplierPartNumbers={{ jlcpcb: ["C20917"] }}
      />
      <silkscreentext text="Q2 cached" pcbX={-4} pcbY={-3.2} fontSize={0.6} />
      <silkscreentext text="Q3 unknown" pcbX={4} pcbY={-3.2} fontSize={0.6} />
    </board>,
  )
  await circuit.renderUntilSettled()

  const [cached, uncached] = circuit.db.pcb_component.list()
  expect(cached.pin1_location).toBe("leftside_top")
  expect(cached.supplier_pin1_location_map).toEqual({
    jlcpcb: "rightside_bottom",
  })
  expect(uncached.pin1_location).toBe("leftside_top")
  expect(uncached.supplier_pin1_location_map).toBeUndefined()
  expect(circuit).toMatchPcbSnapshot(import.meta.path)
})
