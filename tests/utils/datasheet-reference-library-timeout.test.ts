import { expect, test } from "bun:test"
import { fetchDatasheetReferenceFootprint } from "lib/utils/footprints/fetch-datasheet-reference-footprint"
import referenceResponse from "tests/fixtures/assets/datasheet-courtyard-references/smaj16a.json"

test("optional reference loading settles when a footprint library never responds", async () => {
  const platformFetch: typeof fetch = Object.assign(
    async () =>
      Response.json({
        datasheet: {
          ...referenceResponse.datasheet,
          footprinter_string: "kicad:Diode_SMD:D_SMA",
        },
      }),
    { preconnect: () => {} },
  )
  let libraryCalls = 0
  const footprint = await fetchDatasheetReferenceFootprint("SMAJ16A", {
    platformFetch,
    footprintLibraryMap: {
      kicad: async () => {
        libraryCalls++
        return new Promise(() => {})
      },
    },
  })
  expect(footprint).toBeUndefined()
  expect(libraryCalls).toBe(1)
}, 8_000)
