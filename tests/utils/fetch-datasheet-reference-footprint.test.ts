import { expect, test } from "bun:test"
import { fetchDatasheetReferenceFootprint } from "lib/utils/footprints/fetch-datasheet-reference-footprint"
import referenceResponse from "tests/fixtures/assets/datasheet-courtyard-references/smaj16a.json"

test("incomplete references and supplier aliases remain unknown without evaluating stored source", async () => {
  const incompleteReferences = [
    { ...referenceResponse.datasheet, footprinter_string: null },
    { ...referenceResponse.datasheet, footprinter_string: "" },
    { ...referenceResponse.datasheet, footprinter_string: "not_a_footprint" },
    { ...referenceResponse.datasheet, datasheet_pdf_urls: [] },
    { ...referenceResponse.datasheet, footprinter_string: "jlcpcb:C908195" },
    { ...referenceResponse.datasheet, footprinter_string: "lcsc:C908195" },
    {
      ...referenceResponse.datasheet,
      footprinter_string: "kicad:Diode_SMD:D_SMA",
    },
    {
      ...referenceResponse.datasheet,
      footprinter_string: null,
      generated_tsx: 'throw new Error("Stored source must never execute")',
    },
  ]
  for (const datasheet of incompleteReferences) {
    const platformFetch: typeof fetch = Object.assign(
      async () => Response.json({ datasheet }),
      { preconnect: () => {} },
    )
    const reference = await fetchDatasheetReferenceFootprint("SMAJ16A", {
      platformFetch,
      footprintLibraryMap: {
        jlcpcb: async () => {
          throw new Error("A supplier import is not independent")
        },
      },
    })
    expect(reference).toBeUndefined()
  }

  const notFoundFetch: typeof fetch = Object.assign(
    async () => new Response(null, { status: 404 }),
    { preconnect: () => {} },
  )
  expect(
    await fetchDatasheetReferenceFootprint("SMAJ16A", {
      platformFetch: notFoundFetch,
    }),
  ).toBeUndefined()
})
