import { expect, test } from "bun:test"
import { type InputComponent, PackSolver2 } from "calculate-packing"
import { tryPackLayerComponentsInBounds } from "lib/components/primitive-components/Group/Group_doInitialPcbLayoutPack/tryPackLayerComponentsInBounds"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("bounded pcbPack retry enforces the remaining pcbPackSolverTimeoutMs budget", async () => {
  const manyComponents: InputComponent[] = Array.from(
    { length: 200 },
    (_, index) => ({
      componentId: `comp_${index}`,
      pads: [],
      courtyard: {
        offsetFromCenter: { x: 0, y: 0 },
        width: 2,
        height: 2,
      },
      availableRotationDegrees: [0, 90, 180, 270],
    }),
  )

  let clockCalls = 0
  const retryResult = tryPackLayerComponentsInBounds({
    components: manyComponents,
    obstacles: [],
    bounds: { minX: -20, maxX: 20, minY: -20, maxY: 20 },
    minGap: 1,
    deadlineMs: 105,
    getCurrentTime: () => {
      clockCalls += 1
      return 100 + clockCalls
    },
  })

  expect(retryResult).toEqual({ components: null, timedOut: true })
  expect(clockCalls).toBeLessThanOrEqual(10)

  const originalNow = performance.now.bind(performance)
  const originalStep = PackSolver2.prototype.step
  let packSolverFailed = false

  PackSolver2.prototype.step = function (...args) {
    const result = originalStep.apply(this, args)
    if (this.failed) {
      packSolverFailed = true
    }
    return result
  }
  performance.now = () => (packSolverFailed ? 1010 : 1000)

  try {
    const { circuit } = getTestFixture({
      platform: { pcbPackSolverTimeoutMs: 5 },
    })

    circuit.add(
      <board width="40mm" height="40mm" routingDisabled>
        <group name="G" pcbPack pcbX={0} pcbY={0} width="18mm" height="8mm">
          <resistor name="R1" resistance="1k" footprint="0603" />
          <resistor name="R2" resistance="1k" footprint="0603" />
          <resistor name="R3" resistance="1k" footprint="0603" />
          <resistor name="R4" resistance="1k" footprint="0603" />
          <resistor name="R5" resistance="1k" footprint="0603" />
          <resistor name="R6" resistance="1k" footprint="0603" />
          <resistor name="R7" resistance="1k" footprint="0603" />
          <resistor name="R8" resistance="1k" footprint="0603" />
          <resistor name="R9" resistance="1k" footprint="0603" />
          <resistor name="R10" resistance="1k" footprint="0603" />
        </group>
      </board>,
    )

    await circuit.renderUntilSettled()

    expect(packSolverFailed).toBe(true)
    const packingErrors = circuit.db.pcb_packing_error.list()
    expect(packingErrors).toHaveLength(1)
    expect(packingErrors[0]?.message).toContain(
      "PackSolver2 timed out after 5ms",
    )
  } finally {
    PackSolver2.prototype.step = originalStep
    performance.now = originalNow
  }
})
