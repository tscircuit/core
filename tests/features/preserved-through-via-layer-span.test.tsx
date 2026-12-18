import { expect, test } from "bun:test"
import { getTestFixture } from "tests/fixtures/get-test-fixture"
import { getSimpleRouteJsonFromCircuitJson } from "lib/utils/autorouting/getSimpleRouteJsonFromCircuitJson"

test("preserved local escapes retain the complete physical barrel span", async () => {
  const { circuit } = getTestFixture()
  circuit.add(
    <board
      width={12}
      height={10}
      layers={8}
      routeRemaining={false}
      minTraceWidth={0.1}
      minViaPadDiameter={0.3}
      minViaHoleDiameter={0.1}
    >
      <fanout autorouter="dogbone" fanoutRoutingLayers={["inner2"]}>
        <chip
          name="U1"
          connections={{ pin1: "net.A" }}
          footprint={
            <footprint>
              <smtpad
                portHints={["1"]}
                pcbX={0}
                pcbY={0}
                shape="circle"
                radius={0.2}
              />
              <smtpad
                portHints={["2"]}
                pcbX={0.8}
                pcbY={0}
                shape="circle"
                radius={0.2}
              />
              <smtpad
                portHints={["3"]}
                pcbX={0}
                pcbY={0.8}
                shape="circle"
                radius={0.2}
              />
              <smtpad
                portHints={["4"]}
                pcbX={0.8}
                pcbY={0.8}
                shape="circle"
                radius={0.2}
              />
            </footprint>
          }
        />
      </fanout>
      <pcbnotetext
        pcbY={-3}
        fontSize={0.25}
        text="Local escape reaches inner2; its through barrel spans all eight layers"
      />
    </board>,
  )
  await circuit.renderUntilSettled()
  expect(circuit.db.pcb_autorouting_error.list()).toEqual([])
  const via = circuit.db.pcb_via.list()[0]!
  expect(via.layers).toHaveLength(8)
  const { simpleRouteJson } = getSimpleRouteJsonFromCircuitJson({
    circuitJson: circuit.getCircuitJson(),
  })
  const preservedVia = simpleRouteJson
    .traces!.flatMap((trace) => trace.route)
    .find((point) => point.route_type === "via")!
  expect(preservedVia).toMatchObject({ x: via.x, y: via.y, layers: via.layers })
  expect(
    simpleRouteJson.obstacles.some(
      (obstacle) => obstacle.circuitJsonMetadata?.pcb_via_id === via.pcb_via_id,
    ),
  ).toBe(false)
  expect(circuit).toMatchPcbSnapshot(import.meta.path)
})
