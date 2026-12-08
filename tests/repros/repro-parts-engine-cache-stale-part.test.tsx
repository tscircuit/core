import { expect, test } from "bun:test"
import type { PartsEngine } from "@tscircuit/props"
import type { LocalCacheEngine } from "lib/local-cache-engine"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

/**
 * The parts engine cache key holds the values a parts engine searches by.
 * When the cache outlives a build (e.g. a cache kept on disk), editing a
 * capacitor's capacitance or its voltage rating asks the parts engine again,
 * and an unchanged capacitor is still served from the cache.
 */
test("repro: parts engine cache finds a new part after a capacitor's capacitance or voltage rating changes", async () => {
  const cache = new Map<string, string>()
  const localCacheEngine: LocalCacheEngine = {
    getItem: (key) => cache.get(key) ?? null,
    setItem: (key, value) => {
      cache.set(key, value)
    },
  }

  // Names the part after what was asked for, so a stale part is easy to see
  let findPartCalls = 0
  const partsEngine: PartsEngine = {
    findPart: async ({ sourceComponent }) => {
      findPartCalls++
      if (sourceComponent.type !== "source_component") return {}
      if (sourceComponent.ftype !== "simple_capacitor") return {}
      const { display_capacitance, max_voltage_rating } = sourceComponent
      return { jlcpcb: [`${display_capacitance}-${max_voltage_rating}V`] }
    },
  }

  const buildAndGetPart = async (capacitorProps: {
    capacitance: string
    maxVoltageRating: string
  }) => {
    const { circuit } = getTestFixture({
      platform: { partsEngine, localCacheEngine },
    })
    circuit.add(
      <board width="10mm" height="10mm">
        <capacitor name="C1" footprint="0402" {...capacitorProps} />
      </board>,
    )
    await circuit.renderUntilSettled()
    return circuit.db.source_component.list()[0].supplier_part_numbers?.jlcpcb
  }

  expect(
    await buildAndGetPart({ capacitance: "100nF", maxVoltageRating: "16V" }),
  ).toEqual(["100nF-16V"])
  expect(findPartCalls).toBe(1)

  // The capacitance is edited.
  expect(
    await buildAndGetPart({ capacitance: "220nF", maxVoltageRating: "16V" }),
  ).toEqual(["220nF-16V"])
  expect(findPartCalls).toBe(2)

  // Only the voltage rating differs from the first build.
  expect(
    await buildAndGetPart({ capacitance: "100nF", maxVoltageRating: "50V" }),
  ).toEqual(["100nF-50V"])
  expect(findPartCalls).toBe(3)

  // The capacitor of the first build again, now behind a resistor, which
  // gives it another source_component_id. Its part comes from the cache: the
  // one new call is for the resistor.
  const { circuit } = getTestFixture({
    platform: { partsEngine, localCacheEngine },
  })
  circuit.add(
    <board width="10mm" height="10mm">
      <resistor name="R1" resistance="1k" footprint="0402" />
      <capacitor
        name="C1"
        footprint="0402"
        capacitance="100nF"
        maxVoltageRating="16V"
      />
    </board>,
  )
  await circuit.renderUntilSettled()
  expect(circuit.db.source_component.getWhere({ name: "C1" })).toMatchObject({
    source_component_id: "source_component_1",
    supplier_part_numbers: { jlcpcb: ["100nF-16V"] },
  })
  expect(findPartCalls).toBe(4)
})
