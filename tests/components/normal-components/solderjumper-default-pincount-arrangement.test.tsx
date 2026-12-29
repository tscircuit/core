import { expect, test } from "bun:test"
import type { SolderJumper } from "lib/components"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("SolderJumper._getSchematicPortArrangement defaults to 2 pins when footprint and pinCount are omitted", async () => {
  const { circuit } = getTestFixture()

  circuit.add(
    <board width={20} height={10} routingDisabled>
      <solderjumper name="SJ1" />
      <solderjumper name="SJ2" schDirection="left" />
      <solderjumper name="SJ3" pinCount={3} />
      <solderjumper name="SJ4" footprint="solderjumper3" />
    </board>,
  )

  await circuit.renderUntilSettled()

  const sj1 = circuit.selectOne(".SJ1") as SolderJumper
  const sj2 = circuit.selectOne(".SJ2") as SolderJumper
  const sj3 = circuit.selectOne(".SJ3") as SolderJumper
  const sj4 = circuit.selectOne(".SJ4") as SolderJumper

  expect(sj1._getSchematicPortArrangement()).toEqual({
    leftSize: 0,
    rightSize: 2,
  })
  expect(sj2._getSchematicPortArrangement()).toEqual({
    leftSize: 2,
    rightSize: 0,
  })
  expect(sj3._getSchematicPortArrangement()).toEqual({
    leftSize: 0,
    rightSize: 3,
  })
  expect(sj4._getSchematicPortArrangement()).toEqual({
    leftSize: 0,
    rightSize: 3,
  })
})
