import { expect, test } from "bun:test"
import { TscircuitAutorouter } from "lib/utils/autorouting/CapacityMeshAutorouter"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("keeps copper and reports a differential pair routing failure", async () => {
  const { circuit } = getTestFixture()
  circuit.add(
    <board
      width={24}
      height={14}
      schematicDisabled
      autorouter={{
        algorithmFn: async (input) =>
          Object.assign(new TscircuitAutorouter(input), {
            getPostProcessingErrors: () => [
              { message: "USB pair exceeds the uncoupled length limit" },
            ],
          }),
      }}
    >
      <chip name="U1" footprint="soic8" pcbX={-6} />
      <chip name="U2" footprint="soic8" pcbX={6} />
      <trace from="U1.pin7" to="U2.pin2" />
      <trace from="U1.pin6" to="U2.pin3" />
      <differentialpair
        positiveConnection="U1.pin7"
        negativeConnection="U1.pin6"
      />
    </board>,
  )
  await circuit.renderUntilSettled()
  expect(circuit.db.pcb_trace.list()).toHaveLength(2)
  expect(circuit.db.pcb_autorouting_error.list()).toMatchObject([
    {
      message:
        "Best-effort routing: USB pair exceeds the uncoupled length limit",
    },
  ])
})
