import { expect, test } from "bun:test"
import { renderTransientChannelRun } from "./render-transient-channel-run"

test("PCB transient simulation writes probeAtReceiverDie", async () => {
  const run = await renderTransientChannelRun({ probeAtReceiverDie: true })

  expect(run.probe_at_receiver_die).toBe(true)
})
