import { expect, test } from "bun:test"
import type { AutoroutingEndEvent } from "lib/events"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("save a GND route through two manually placed vias", async () => {
  const { circuit } = getTestFixture()
  const completed: AutoroutingEndEvent[] = []
  circuit.on("autorouting:end", (event) =>
    completed.push(structuredClone(event)),
  )
  const footprint = (
    <footprint>
      <smtpad portHints={["pin1"]} width={0.8} height={0.8} shape="rect" />
    </footprint>
  )

  circuit.add(
    <board width={8} height={6} layers={2} schematicDisabled isViaInPadAllowed>
      <pcbnotetext pcbY={2} text="GND route through two placed vias" />
      <chip name="U1" pcbX={-2} footprint={footprint} />
      <chip name="U2" pcbX={2} footprint={footprint} />
      <trace from="U1.pin1" to="net.GND" />
      <trace from="U2.pin1" to="net.GND" />
      <via
        pcbX={-2}
        holeDiameter={0.2}
        outerDiameter={0.6}
        connectsTo="net.GND"
      />
      <via
        pcbX={2}
        holeDiameter={0.2}
        outerDiameter={0.6}
        connectsTo="net.GND"
      />
    </board>,
  )
  await circuit.renderUntilSettled()

  expect(completed).toHaveLength(1)
  expect(
    completed[0]!.simpleRouteJson.traces?.[0]?.route.map(
      (point) => point.route_type,
    ),
  ).toEqual([
    "wire",
    "through_obstacle",
    "wire",
    "wire",
    "through_obstacle",
    "wire",
  ])
  expect(completed[0]!.pcbTracePathsUnavailableReason).toBe(
    "Only port-anchored wire/via routes can be saved",
  )
  await expect(circuit).toMatchPcbSnapshot(import.meta.path)
})
