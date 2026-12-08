import { expect, test } from "bun:test"
import { renderTransientChannelRun } from "./render-transient-channel-run"

test("PCB transient simulation writes the nearby copper inclusion distance in mm", async () => {
  const run = await renderTransientChannelRun({
    nearbyCopperInclusionDistance: "500um",
  })

  expect(run.nearby_copper_inclusion_distance).toBe(0.5)
})

test("PCB transient simulation keeps a zero nearby copper inclusion distance", async () => {
  const run = await renderTransientChannelRun({
    nearbyCopperInclusionDistance: 0,
  })

  expect(run.nearby_copper_inclusion_distance).toBe(0)
})
