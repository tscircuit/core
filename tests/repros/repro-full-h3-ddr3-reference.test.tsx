import { expect, test } from "bun:test"
import { getTestFixture } from "tests/fixtures/get-test-fixture"
import { H3DdrReferenceBoard } from "tests/fixtures/h3-ddr/full-board/board"

test("route the full two-layer Allwinner H3 DDR3 reference board", async () => {
  const { circuit } = getTestFixture()
  circuit.add(<H3DdrReferenceBoard />)
  await circuit.renderUntilSettled()

  expect(circuit.db.pcb_component.list()).toHaveLength(20)
  expect(circuit.db.pcb_smtpad.list()).toHaveLength(479)
  expect(circuit.db.pcb_autorouting_error.list()).toMatchObject([
    {
      message: expect.stringContaining("only 9 of 11 connections could escape"),
    },
  ])
  await expect(circuit).toMatchPcbSnapshot(import.meta.path, {
    width: 1400,
    height: 900,
    shouldDrawErrors: false,
    shouldDrawRatsNest: true,
    showErrorsInTextOverlay: false,
    showPcbGroups: false,
    showDebugObjects: false,
  })
}, 60_000)
