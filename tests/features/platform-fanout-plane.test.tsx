import { expect, test } from "bun:test"
import type { AutorouterDefinition } from "@tscircuit/props"
import { FanoutAutorouter } from "lib/utils/autorouting/FanoutAutorouter"
import type { SimpleRouteJson } from "lib/utils/autorouting/SimpleRouteJson"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("a platform fanout router receives the plane connection", async () => {
  const createFanout = (input: SimpleRouteJson) =>
    new FanoutAutorouter(input, {
      mode: "fanout",
      fanoutRoutingLayers: ["inner1"],
    })
  const { circuit } = getTestFixture({
    platform: {
      autorouterMap: {
        fanout: {
          createAutorouter:
            createFanout as unknown as AutorouterDefinition["createAutorouter"],
        },
      },
    },
  })
  circuit.add(
    <board width={8} height={6} layers={4}>
      <resistor name="R1" resistance="10k" footprint="0603" />
      <net name="GND" isGroundNet />
      <copperpour layer="inner1" connectsTo="net.GND" />
      <autoroutingphase
        phaseIndex={0}
        autorouter="fanout"
        fanoutPourNetMap={{ inner1: "GND" }}
        connections={["GND_DROP"]}
      />
      <trace
        name="GND_DROP"
        from=".R1 > .pin1"
        to="net.GND"
        routingPhaseIndex={0}
      />
    </board>,
  )
  await circuit.renderUntilSettled()
  expect(circuit.db.pcb_via.list()).toHaveLength(1)
  expect(circuit).toMatchPcbSnapshot(import.meta.path)
})
