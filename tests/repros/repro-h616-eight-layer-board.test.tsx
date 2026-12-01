import { expect, test } from "bun:test"
import { getTestFixture } from "tests/fixtures/get-test-fixture"
import H616EightLayerBoard from "./fixtures/h616-eight-layer-board.fixture"

test("repro: the eight-layer H616 board stops in its first DDR phase", async () => {
  const { circuit } = getTestFixture()
  circuit.add(<H616EightLayerBoard />)
  await circuit.renderUntilSettled()
  await expect(circuit).toMatchPcbSnapshot(import.meta.path)
}, 900_000)
