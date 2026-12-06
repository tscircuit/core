import { expect, test } from "bun:test"
import { fetchDatasheetReferenceFootprint } from "lib/utils/footprints/fetch-datasheet-reference-footprint"
import referenceResponse from "tests/fixtures/assets/datasheet-courtyard-references/smaj16a.json"

test("a different manufacturer variant cannot validate a courtyard", async () => {
  const platformFetch: typeof fetch = Object.assign(
    async () => Response.json(referenceResponse),
    { preconnect: () => {} },
  )
  await expect(
    fetchDatasheetReferenceFootprint("SMAJ16CA", { platformFetch }),
  ).rejects.toThrow("Datasheet lookup returned a different chip for smaj16ca")
})
