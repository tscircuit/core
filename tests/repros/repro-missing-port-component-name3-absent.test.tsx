import { expect, test } from "bun:test"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test.failing("missing component error omits child combinator", async () => {
  const { circuit } = getTestFixture()
  circuit.schematicDisabled = true
  circuit.add(
    <board width={90} height={24} routingDisabled>
      <trace from=".R9 > .pin1" to="net.SIGNAL" />
      <pcbnotetext
        pcbY={9}
        fontSize={1.2}
        color="#f4f4f4"
        text="R9 is intentionally absent: name the missing component selector"
      />
    </board>,
  )
  await circuit.renderUntilSettled()
  const errors = circuit.db.source_trace_not_connected_error.list()
  expect(errors).toHaveLength(1)
  const message = errors[0].message
  expect(message).toBe(
    'Could not find port for selector ".R9 > .pin1". Component ".R9" not found',
  )
})
