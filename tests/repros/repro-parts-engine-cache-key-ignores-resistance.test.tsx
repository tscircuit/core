import { expect, test } from "bun:test"
import type { LocalCacheEngine } from "lib/local-cache-engine"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

// Repro for https://github.com/tscircuit/core/issues/5566
// The parts engine cache key does not include the component value, so after
// a resistor's resistance is edited the cached supplier part for the old
// value is reused and the parts engine is never asked for the new value.

test("parts engine cache returns the stale part after resistance changes", async () => {
  // One cache shared across builds, like a project's .tscircuit/cache
  const cache: Record<string, string> = {}
  const localCacheEngine: LocalCacheEngine = {
    getItem: (key) => cache[key] ?? null,
    setItem: (key, value) => {
      cache[key] = value
    },
  }

  // Deterministic parts engine: the part number names the value searched
  const searchedResistances: number[] = []
  const partsEngine = {
    findPart: async ({ sourceComponent }: { sourceComponent: any }) => {
      searchedResistances.push(sourceComponent.resistance)
      return { jlcpcb: [`part-for-${sourceComponent.resistance}-ohm`] }
    },
  }

  const build = async (resistance: string) => {
    const { circuit } = getTestFixture({
      platform: { localCacheEngine, partsEngine },
    })
    circuit.add(
      <board width="10mm" height="10mm">
        <resistor name="R1" resistance={resistance} footprint="0402" />
      </board>,
    )
    await circuit.renderUntilSettled()
    const [r1] = circuit.db.source_component.list()
    return r1 as Extract<typeof r1, { ftype: "simple_resistor" }>
  }

  // Build 1: 10k, cache empty, parts engine is called
  const first = await build("10k")
  expect(first.resistance).toBe(10000)
  expect(first.supplier_part_numbers).toEqual({
    jlcpcb: ["part-for-10000-ohm"],
  })

  // Build 2: same project, R1 edited to 1k
  const second = await build("1k")
  expect(second.resistance).toBe(1000)

  // BUG: the 10k part is returned for the 1k resistor.
  // Correct: { jlcpcb: ["part-for-1000-ohm"] }
  expect(second.supplier_part_numbers).toEqual({
    jlcpcb: ["part-for-10000-ohm"],
  })

  // BUG: the parts engine was never asked for 1k.
  // Correct: [10000, 1000]
  expect(searchedResistances).toEqual([10000])
})
