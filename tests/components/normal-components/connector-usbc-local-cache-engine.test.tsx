import { expect, test } from "bun:test"
import type { PartsEngine } from "@tscircuit/props"
import type { AnyCircuitElement } from "circuit-json"
import type { LocalCacheEngine } from "lib/local-cache-engine"
import { getPartCircuitJsonCacheKey } from "lib/utils/fetch-part-circuit-json-with-datasheet"
import usbCC165948CircuitJson from "tests/fixtures/assets/usb-c-C165948.circuit.json"
import externalFootprint from "tests/fixtures/assets/external-0402-footprint.json"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("reuses cached part circuit JSON across build (sync cache) and dev (async cache) when EasyEDA rate-limits", async () => {
  const sharedDiskCache = new Map<string, string>()

  const syncBuildCacheEngine: LocalCacheEngine = {
    getItem: (key) => sharedDiskCache.get(key) ?? null,
    setItem: (key, value) => {
      sharedDiskCache.set(key, value)
    },
  }

  const asyncDevCacheEngine: LocalCacheEngine = {
    getItem: async (key) => {
      await Promise.resolve()
      return sharedDiskCache.get(key) ?? null
    },
    setItem: async (key, value) => {
      await Promise.resolve()
      sharedDiskCache.set(key, value)
    },
  }

  let buildFindPartCalls = 0
  let buildFetchCircuitJsonCalls = 0
  const buildPartsEngine: PartsEngine = {
    findPart: async () => {
      buildFindPartCalls++
      return { jlcpcb: ["C165948"] }
    },
    fetchPartCircuitJson: async ({ supplierPartNumber }) => {
      buildFetchCircuitJsonCalls++
      if (supplierPartNumber === "C165948") {
        return usbCC165948CircuitJson as AnyCircuitElement[]
      }
      return undefined
    },
  }

  // 1. Simulate `tsci build`: populates shared `.tscircuit/cache` once and
  // reuses it across connector footprint inflation, mismatch check, and orientation analysis.
  const buildFixture = getTestFixture({
    platform: {
      partsEngine: buildPartsEngine,
      localCacheEngine: syncBuildCacheEngine,
    },
  })
  buildFixture.circuit.add(
    <board width="30mm" height="20mm">
      <connector name="J1" standard="usb_c" pcbX={0} pcbY={-4} />
    </board>,
  )
  await buildFixture.circuit.renderUntilSettled()

  expect(buildFindPartCalls).toBe(1)
  expect(buildFetchCircuitJsonCalls).toBe(1)
  expect(buildFixture.circuit.db.source_part_not_found_warning.list()).toEqual(
    [],
  )
  const buildPadCount = buildFixture.circuit.db.pcb_smtpad.list().length
  const buildHoleCount = buildFixture.circuit.db.pcb_plated_hole.list().length
  expect(buildPadCount).toBeGreaterThan(0)
  expect(buildHoleCount).toBeGreaterThan(0)

  const expectedPartCacheKey = getPartCircuitJsonCacheKey({
    supplierPartNumber: "C165948",
    includeDatasheetInformation: false,
  })
  expect(expectedPartCacheKey).not.toBeNull()
  expect(sharedDiskCache.has(expectedPartCacheKey!)).toBe(true)

  // 2. Simulate `tsci dev` while EasyEDA returns HTTP 403 rate limit:
  // async `/api/cache` engine serves the cached part Circuit JSON with 0 live fetches.
  let devFindPartCalls = 0
  let devFetchCircuitJsonCalls = 0
  const rateLimitedDevPartsEngine: PartsEngine = {
    findPart: async () => {
      devFindPartCalls++
      throw new Error("Unexpected live findPart call during cached dev render")
    },
    fetchPartCircuitJson: async ({ supplierPartNumber }) => {
      devFetchCircuitJsonCalls++
      throw new Error(
        `EasyEDA API rate limit exceeded while searching for "${supplierPartNumber}" (HTTP 403). EasyEDA rate-limits by IP — the part number is likely fine. Wait ~2 minutes and try again.`,
      )
    },
  }

  const devFixture = getTestFixture({
    platform: {
      partsEngine: rateLimitedDevPartsEngine,
      localCacheEngine: asyncDevCacheEngine,
    },
  })
  devFixture.circuit.add(
    <board width="30mm" height="20mm">
      <connector name="J1" standard="usb_c" pcbX={0} pcbY={-4} />
    </board>,
  )
  await devFixture.circuit.renderUntilSettled()

  expect(devFindPartCalls).toBe(0)
  expect(devFetchCircuitJsonCalls).toBe(0)
  expect(devFixture.circuit.db.source_part_not_found_warning.list()).toEqual([])
  expect(
    devFixture.circuit.db.pcb_connector_not_in_accessible_orientation_warning.list(),
  ).toEqual([])
  expect(devFixture.circuit.db.pcb_smtpad.list()).toHaveLength(buildPadCount)
  expect(devFixture.circuit.db.pcb_plated_hole.list()).toHaveLength(
    buildHoleCount,
  )
})

test("does not cache failed, empty, or degraded datasheet-fallback part circuit JSON fetches", async () => {
  const store = new Map<string, string>()
  const localCacheEngine: LocalCacheEngine = {
    getItem: (key) => store.get(key) ?? null,
    setItem: (key, value) => {
      store.set(key, value)
    },
  }

  // 1. Transient HTTP 403 failure must not poison localCacheEngine; next render succeeds.
  let shouldRateLimit = true
  let fetchCalls = 0
  const partsEngine: PartsEngine = {
    findPart: async () => ({ jlcpcb: ["C165948"] }),
    fetchPartCircuitJson: async () => {
      fetchCalls++
      if (shouldRateLimit) {
        throw new Error(
          'EasyEDA API rate limit exceeded while searching for "C165948" (HTTP 403).',
        )
      }
      return usbCC165948CircuitJson as AnyCircuitElement[]
    },
  }

  const failedFixture = getTestFixture({
    platform: { partsEngine, localCacheEngine },
  })
  failedFixture.circuit.add(
    <board width="30mm" height="20mm">
      <connector name="J1" standard="usb_c" />
    </board>,
  )
  await failedFixture.circuit.renderUntilSettled()
  expect(
    failedFixture.circuit.db.source_part_not_found_warning.list(),
  ).toHaveLength(1)
  expect(
    [...store.keys()].filter((key) => key.startsWith("part-circuit-json:")),
  ).toEqual([])

  shouldRateLimit = false
  const recoveredFixture = getTestFixture({
    platform: { partsEngine, localCacheEngine },
  })
  recoveredFixture.circuit.add(
    <board width="30mm" height="20mm">
      <connector name="J1" standard="usb_c" />
    </board>,
  )
  await recoveredFixture.circuit.renderUntilSettled()
  expect(
    recoveredFixture.circuit.db.source_part_not_found_warning.list(),
  ).toEqual([])
  expect(recoveredFixture.circuit.db.pcb_smtpad.list().length).toBeGreaterThan(
    0,
  )
  expect(fetchCalls).toBe(2)

  // 2. Corrupt cache entry gracefully falls back to live fetchPartCircuitJson and repairs cache.
  const partCacheKey = getPartCircuitJsonCacheKey({
    supplierPartNumber: "C165948",
    includeDatasheetInformation: false,
  })!
  store.set(partCacheKey, "{corrupt-json")

  const repairedFixture = getTestFixture({
    platform: { partsEngine, localCacheEngine },
  })
  repairedFixture.circuit.add(
    <board width="30mm" height="20mm">
      <connector name="J1" standard="usb_c" />
    </board>,
  )
  await repairedFixture.circuit.renderUntilSettled()
  expect(
    repairedFixture.circuit.db.source_part_not_found_warning.list(),
  ).toEqual([])
  expect(fetchCalls).toBe(3)
  expect(() => JSON.parse(store.get(partCacheKey)!)).not.toThrow()

  // 3. Degraded datasheet fallback (includeDatasheetInformation=true failing and
  // falling back to false) must not cache under the enriched true key.
  let datasheetShouldFail = true
  const chipPartsEngine: PartsEngine = {
    findPart: async () => ({}),
    fetchPartCircuitJson: async (req: any) => {
      if (req.includeDatasheetInformation && datasheetShouldFail) {
        throw new Error("Datasheet service timeout")
      }
      return externalFootprint as AnyCircuitElement[]
    },
  }

  const degradedChipFixture = getTestFixture({
    platform: {
      partsEngine: chipPartsEngine,
      localCacheEngine,
      pcbDisabled: true,
      schematicDisabled: true,
    },
  })
  degradedChipFixture.circuit.add(
    <board width="10mm" height="10mm">
      <chip
        name="U1"
        manufacturerPartNumber="TEST_IC"
        footprint="jlcpcb:C_IC_1"
        supplierPartNumbers={{ jlcpcb: ["C_IC_1"] }}
        pinAttributes={{ pin1: { requiresVoltage: "3.3V" } }}
      />
    </board>,
  )
  await degradedChipFixture.circuit.renderUntilSettled()
  const enrichedChipKey = getPartCircuitJsonCacheKey({
    supplierPartNumber: "C_IC_1",
    manufacturerPartNumber: "TEST_IC",
    includeDatasheetInformation: true,
  })!
  expect(store.has(enrichedChipKey)).toBe(false)

  // Once the datasheet service recovers, a new render caches the enriched result.
  datasheetShouldFail = false
  const healthyChipFixture = getTestFixture({
    platform: {
      partsEngine: chipPartsEngine,
      localCacheEngine,
      pcbDisabled: true,
      schematicDisabled: true,
    },
  })
  healthyChipFixture.circuit.add(
    <board width="10mm" height="10mm">
      <chip
        name="U1"
        manufacturerPartNumber="TEST_IC"
        footprint="jlcpcb:C_IC_1"
        supplierPartNumbers={{ jlcpcb: ["C_IC_1"] }}
        pinAttributes={{ pin1: { requiresVoltage: "3.3V" } }}
      />
    </board>,
  )
  await healthyChipFixture.circuit.renderUntilSettled()
  expect(store.has(enrichedChipKey)).toBe(true)
})

test("synchronously throwing fetchPartCircuitJson during synchronous circuit.render() never leaks an unhandled rejection", async () => {
  const syncThrowingPartsEngine: PartsEngine = {
    findPart: () => ({ jlcpcb: ["C_MISSING"] }),
    fetchPartCircuitJson: () => {
      throw new Error("No downloaded supplier footprint for C_MISSING")
    },
  }

  const store = new Map<string, string>()
  const syncCacheEngine: LocalCacheEngine = {
    getItem: (key) => store.get(key) ?? null,
    setItem: (key, value) => {
      store.set(key, value)
    },
  }

  for (const localCacheEngine of [undefined, syncCacheEngine]) {
    const { circuit } = getTestFixture({
      platform: {
        partsEngine: syncThrowingPartsEngine,
        localCacheEngine,
      },
    })
    circuit.add(
      <board width="10mm" height="10mm">
        <chip
          name="U1"
          footprint="0402"
          manufacturerPartNumber="TEST_SYNC_THROW"
          supplierPartNumbers={{ jlcpcb: ["C_MISSING"] }}
          pinLabels={{ pin1: "VDD", pin2: "GND" }}
        />
      </board>,
    )
    circuit.render()
    await new Promise((resolve) => setTimeout(resolve, 20))
    expect(circuit.db.source_component.list()).toHaveLength(1)
  }
})
