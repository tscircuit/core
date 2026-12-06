import { expect, test } from "bun:test"
import { fp } from "@tscircuit/footprinter"
import { fetchDatasheetReferenceFootprint } from "lib/utils/footprints/fetch-datasheet-reference-footprint"
import referenceResponse from "tests/fixtures/assets/datasheet-courtyard-references/smaj16a.json"

test("datasheet references reuse the configured footprint library and exact manufacturer lookup", async () => {
  const footprint = fp.string("sma").circuitJson()
  const requests: string[] = []
  const platformFetch: typeof fetch = Object.assign(
    async (url: string | URL | Request) => {
      requests.push(String(url))
      return Response.json({
        datasheet: {
          ...referenceResponse.datasheet,
          footprinter_string: "kicad:Diode_SMD:D_SMA",
        },
      })
    },
    { preconnect: () => {} },
  )
  const footprintNames: string[] = []
  const reference = await fetchDatasheetReferenceFootprint("SMAJ16A", {
    platformFetch,
    footprintLibraryMap: {
      kicad: async (name) => {
        footprintNames.push(name)
        return { footprintCircuitJson: footprint }
      },
    },
  })
  expect(requests).toEqual([
    "https://api.tscircuit.com/datasheets/get?chip_name=smaj16a",
  ])
  expect(footprintNames).toEqual(["Diode_SMD:D_SMA"])
  expect(reference).toEqual(footprint)
})
