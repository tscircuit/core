import { expect, test } from "bun:test"
import { getTestFixture } from "tests/fixtures/get-test-fixture"
import H616CompleteBoard from "./fixtures/h616-complete-board"

test.skipIf(process.env.RUN_H616_E2E !== "1")(
  "routes the complete H616 board with its DDR timing constraints",
  async () => {
    const { circuit } = getTestFixture()
    circuit.add(<H616CompleteBoard />)
    await circuit.renderUntilSettled()
    expect(
      circuit
        .getCircuitJson()
        .filter((element) => element.type.endsWith("_error")),
    ).toEqual([])
    await expect(circuit).toMatchPcbSnapshot(import.meta.path, {
      layer: "top",
      width: 1200,
      height: 1450,
      matchBoardAspectRatio: true,
      showDebugObjects: false,
    })
  },
  7_200_000,
)
