import { expect, test } from "bun:test"
import type { PartsEngine } from "@tscircuit/props"
import type { LocalCacheEngine } from "lib/local-cache-engine"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

/**
 * A parts engine searches fuses by current rating, so a cached lookup for a
 * 0.5A fuse must not be reused after the fuse is changed to 5A.
 */
test("repro: parts engine cache finds a new part after a fuse's current rating changes", async () => {
  const cache = new Map<string, string>()
  const localCacheEngine: LocalCacheEngine = {
    getItem: (key) => cache.get(key) ?? null,
    setItem: (key, value) => {
      cache.set(key, value)
    },
  }

  // Names the part after the requested rating, so a stale part is easy to see
  const partsEngine: PartsEngine = {
    findPart: async ({ sourceComponent }) => {
      if (sourceComponent.type !== "source_component") return {}
      if (sourceComponent.ftype !== "simple_fuse") return {}
      return { jlcpcb: [`fuse-${sourceComponent.current_rating_amps}A`] }
    },
  }

  const { circuit: circuit1 } = getTestFixture({
    platform: { partsEngine, localCacheEngine },
  })
  circuit1.add(
    <board width="10mm" height="10mm">
      <fuse name="F1" footprint="1206" currentRating="0.5A" />
    </board>,
  )
  await circuit1.renderUntilSettled()
  expect(
    circuit1.db.source_component.list()[0].supplier_part_numbers?.jlcpcb,
  ).toEqual(["fuse-0.5A"])

  const { circuit: circuit2 } = getTestFixture({
    platform: { partsEngine, localCacheEngine },
  })
  circuit2.add(
    <board width="10mm" height="10mm">
      <fuse name="F1" footprint="1206" currentRating="5A" />
    </board>,
  )
  await circuit2.renderUntilSettled()
  expect(
    circuit2.db.source_component.list()[0].supplier_part_numbers?.jlcpcb,
  ).toEqual(["fuse-5A"])
})
