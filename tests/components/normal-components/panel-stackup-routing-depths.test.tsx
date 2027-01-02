import { expect, test } from "bun:test"
import type { AutoroutingStartEvent } from "lib/events"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("routing uses matching depths for default and preset stackups on a panel", async () => {
  const { circuit } = getTestFixture()
  const routingStarts: AutoroutingStartEvent[] = []
  circuit.on("autorouting:start", (event) => routingStarts.push(event))
  circuit.add(
    <panel
      width={40}
      height={20}
      layoutMode="grid"
      col={2}
      panelizationMethod="none"
    >
      <board name="default" width={10} height={10} layers={4}>
        <resistor name="R1" resistance="1k" footprint="0402" pcbX={-2} />
        <resistor name="R2" resistance="1k" footprint="0402" pcbX={2} />
        <trace from=".R1 > .pin1" to=".R2 > .pin1" />
      </board>
      <board
        name="preset"
        width={10}
        height={10}
        layers={4}
        fabricatorPreset="jlcpcb_standard"
      >
        <resistor name="R1" resistance="1k" footprint="0402" pcbX={-2} />
        <resistor name="R2" resistance="1k" footprint="0402" pcbX={2} />
        <trace from=".R1 > .pin1" to=".R2 > .pin1" />
      </board>
    </panel>,
  )
  await circuit.renderUntilSettled()

  const [defaultBoard, presetBoard] = circuit.db.pcb_board.list()
  const defaultRouteInput = routingStarts.find(
    (event) => event.subcircuit_id === defaultBoard!.subcircuit_id,
  )?.simpleRouteJson
  const presetRouteInput = routingStarts.find(
    (event) => event.subcircuit_id === presetBoard!.subcircuit_id,
  )?.simpleRouteJson
  expect(presetRouteInput?.layerDepths).toHaveProperty("inner1")
  expect(defaultRouteInput?.layerDepths).toEqual(presetRouteInput?.layerDepths)
  expect(circuit.db.pcb_trace.list()).toHaveLength(2)
})
