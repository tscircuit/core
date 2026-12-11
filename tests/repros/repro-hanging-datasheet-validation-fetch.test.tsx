import { expect, test } from "bun:test"
import type { BoardProps, PartsEngine } from "@tscircuit/props"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

const waitForSettledOrTimeout = async (
  renderPromise: Promise<void>,
  timeoutMs: number,
  scheduleTimeout: typeof setTimeout,
): Promise<"settled" | "timed_out"> => {
  let timer: ReturnType<typeof setTimeout> | undefined
  const timeoutPromise = new Promise<"timed_out">((resolve) => {
    timer = scheduleTimeout(() => resolve("timed_out"), timeoutMs)
  })
  try {
    return await Promise.race([
      renderPromise.then(() => "settled" as const),
      timeoutPromise,
    ])
  } finally {
    clearTimeout(timer)
  }
}

test("hanging partsEngine.fetchPartCircuitJson does not block renderUntilSettled", async () => {
  const originalSetTimeout = globalThis.setTimeout
  let releaseFetch: (() => void) | undefined
  const pendingFetch = new Promise<undefined>((resolve) => {
    releaseFetch = () => resolve(undefined)
  })

  const partsEngine: PartsEngine = {
    findPart: async () => ({}),
    fetchPartCircuitJson: () => pendingFetch,
  }

  const { circuit } = getTestFixture({
    platform: { partsEngine },
  })

  circuit.add(
    <board width="20mm" height="10mm" routingDisabled>
      <chip
        name="U1"
        manufacturerPartNumber="EXAMPLE_IC"
        supplierPartNumbers={{ jlcpcb: ["C123456"] }}
        footprint="soic8"
      />
    </board>,
  )

  const acceleratedSetTimeout = Object.assign(
    (
      callback: (...args: unknown[]) => void,
      delay?: number,
      ...args: unknown[]
    ) =>
      originalSetTimeout(
        callback,
        typeof delay === "number" && delay >= 5_000 ? 10 : delay,
        ...args,
      ),
    originalSetTimeout,
  ) as unknown as typeof setTimeout

  globalThis.setTimeout = acceleratedSetTimeout
  try {
    const outcome = await waitForSettledOrTimeout(
      circuit.renderUntilSettled(),
      1_000,
      originalSetTimeout,
    )
    expect(outcome).toBe("settled")
    expect(circuit.getRunningAsyncEffects()).toHaveLength(0)
    expect(circuit.db.pcb_component.list()).toHaveLength(1)
    expect(circuit.db.pcb_smtpad.list()).toHaveLength(8)
    expect(circuit.db.schematic_component.list()).toHaveLength(1)
  } finally {
    globalThis.setTimeout = originalSetTimeout
    releaseFetch?.()
  }
})

test("partsEngineDisabled on board prevents partsEngine.fetchPartCircuitJson calls", async () => {
  const originalSetTimeout = globalThis.setTimeout
  let fetchCalls = 0
  let releaseFetch: (() => void) | undefined
  const pendingFetch = new Promise<undefined>((resolve) => {
    releaseFetch = () => resolve(undefined)
  })

  const partsEngine: PartsEngine = {
    findPart: async () => ({}),
    fetchPartCircuitJson: () => {
      fetchCalls++
      return pendingFetch
    },
  }

  const { circuit } = getTestFixture({
    platform: { partsEngine },
  })

  const boardPropsWithPartsEngineDisabled: BoardProps & {
    partsEngineDisabled: boolean
  } = {
    width: "20mm",
    height: "10mm",
    routingDisabled: true,
    partsEngineDisabled: true,
  }

  circuit.add(
    <board {...boardPropsWithPartsEngineDisabled}>
      <chip
        name="U1"
        manufacturerPartNumber="EXAMPLE_IC"
        supplierPartNumbers={{ jlcpcb: ["C123456"] }}
        footprint="soic8"
      />
    </board>,
  )

  try {
    const outcome = await waitForSettledOrTimeout(
      circuit.renderUntilSettled(),
      1_000,
      originalSetTimeout,
    )
    expect(outcome).toBe("settled")
    expect(fetchCalls).toBe(0)
  } finally {
    releaseFetch?.()
  }
})
