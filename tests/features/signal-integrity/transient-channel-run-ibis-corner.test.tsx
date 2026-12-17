import { expect, test } from "bun:test"
import { renderTransientChannelRun } from "./render-transient-channel-run"

test("PCB transient simulation writes its IBIS corner", async () => {
  const run = await renderTransientChannelRun({ ibisCorner: "maximum" })

  expect(run.ibis_corner).toBe("maximum")
})
