import { expect, test } from "bun:test"
import { getTestFixture } from "tests/fixtures/get-test-fixture"
import { getSimpleRouteJsonFromCircuitJson } from "lib/utils/autorouting/getSimpleRouteJsonFromCircuitJson"

test("a wired internal bridge does not make connected ground pads assignable", async () => {
  const { circuit } = getTestFixture()
  circuit.add(
    <board width={12} height={8}>
      <interconnect name="IC1" standard="0603" pcbY={1} />
      <resistor name="R1" resistance="1k" footprint="0402" pcbX={-3} />
      <resistor name="R2" resistance="1k" footprint="0402" pcbX={3} />
      <trace from=".IC1 > .pin1" to="net.GND" />
      <trace from=".R1 > .pin1" to="net.GND" />
      <trace from=".R2 > .pin1" to="net.GND" />
      <pcbnotetext
        pcbY={-2.8}
        fontSize={0.22}
        text="Wired ground bridge: remote pads retain their net; only IC1 owns the internal link"
      />
    </board>,
  )
  await circuit.renderUntilSettled()
  expect(circuit.db.pcb_autorouting_error.list()).toEqual([])
  const { simpleRouteJson } = getSimpleRouteJsonFromCircuitJson({
    circuitJson: circuit.getCircuitJson(),
  })
  const resistor = circuit.db.source_component
    .list()
    .find((component) => component.name === "R1")!
  const resistorFootprint = circuit.db.pcb_component
    .list()
    .find(
      (footprint) =>
        footprint.source_component_id === resistor.source_component_id,
    )!
  const resistorPads = simpleRouteJson.obstacles.filter(
    (obstacle) => obstacle.componentId === resistorFootprint.pcb_component_id,
  )
  expect(resistorPads).toHaveLength(2)
  for (const pad of resistorPads) {
    expect(pad.offBoardConnectsTo).toBeUndefined()
    expect(pad.netIsAssignable).toBeUndefined()
  }
  const bridge = circuit.db.source_component
    .list()
    .find((component) => component.name === "IC1")!
  const bridgeFootprint = circuit.db.pcb_component
    .list()
    .find(
      (footprint) =>
        footprint.source_component_id === bridge.source_component_id,
    )!
  const bridgePads = simpleRouteJson.obstacles.filter(
    (obstacle) => obstacle.componentId === bridgeFootprint.pcb_component_id,
  )
  expect(bridgePads).toHaveLength(2)
  for (const pad of bridgePads) {
    expect(pad.offBoardConnectsTo).toHaveLength(1)
    expect(pad.netIsAssignable).toBeUndefined()
  }
  expect(circuit).toMatchPcbSnapshot(import.meta.path)
})
