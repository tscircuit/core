import { expect, test } from "bun:test"
import type { PartsEngine } from "@tscircuit/props"
import type { LocalCacheEngine } from "lib/local-cache-engine"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

/**
 * The parts engine cache key leaves out the values a parts engine searches
 * by. When the cache outlives a build (e.g. a cache kept on disk), editing a
 * capacitor's capacitance or its voltage rating returns the part that was
 * found for the old values, and the parts engine is not asked again.
 */
test("repro: parts engine cache returns the old part after a capacitor's capacitance or voltage rating changes", async () => {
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
  // BUG: the parts engine is not asked again and the 100nF part comes back.
  // Expected ["220nF-16V"] and 2 calls.
  expect(
    await buildAndGetPart({ capacitance: "220nF", maxVoltageRating: "16V" }),
  ).toEqual(["100nF-16V"])
  expect(findPartCalls).toBe(1)

  // Only the voltage rating differs from the first build.
  // BUG: the parts engine is not asked again and the 16V part comes back.
  // Expected ["100nF-50V"] and 3 calls.
  expect(
    await buildAndGetPart({ capacitance: "100nF", maxVoltageRating: "50V" }),
  ).toEqual(["100nF-16V"])
  expect(findPartCalls).toBe(1)
})
