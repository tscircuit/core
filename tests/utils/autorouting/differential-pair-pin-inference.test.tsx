import { expect, test } from "bun:test"
import { getPinAttributeMismatches } from "lib/components/primitive-components/Port/get-pin-attribute-mismatches"
import { getSimpleRouteJsonFromCircuitJson } from "lib/utils/autorouting/getSimpleRouteJsonFromCircuitJson"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

const pins = {
  pin1: { differentialPair: { name: "USB", polarity: "positive" } },
  pin2: { differentialPair: { name: "USB", polarity: "negative" } },
} as const

test("receiver-first metadata skips remote contact ties and deduplicates matching endpoints", () => {
  const { circuit } = getTestFixture()
  circuit.add(
    <board width={30} height={20} routingDisabled schematicDisabled>
      <chip name="U1" footprint="soic8" pinAttributes={pins} />
      <chip name="J1" footprint="soic8" pinAttributes={pins} />
      <trace from="U1.pin1" to="J1.pin1" />
      <trace from="U1.pin2" to="J1.pin2" />
      <trace from="J1.pin1" to="J1.pin3" />
      <trace from="J1.pin2" to="J1.pin4" />
    </board>,
  )
  circuit.render()
  const [p, n] = circuit.db.source_trace.list()
  expect(circuit.db.source_bus.list()).toMatchObject([
    { source_trace_ids: [p!.source_trace_id, n!.source_trace_id] },
  ])
  expect(
    getPinAttributeMismatches(pins.pin1, {
      differential_pair: { polarity: "positive", name: "USB" },
    }),
  ).toEqual([])
})

test("same pair name on separate chips supports net fragments and explicit overrides", () => {
  const { circuit } = getTestFixture()
  circuit.add(
    <board width={30} height={20} routingDisabled schematicDisabled>
      <chip name="U1" footprint="soic8" pinAttributes={pins} pcbX={-8} />
      <chip name="U2" footprint="soic8" pinAttributes={pins} pcbX={8} />
      <chip name="U3" footprint="soic8" />
      <trace from="U1.pin1" to="net.P" />
      <trace from="U1.pin2" to="net.N" />
      <trace from="U3.pin1" to="net.P" />
      <trace from="U3.pin2" to="net.N" />
      <trace name="P2" from="U2.pin1" to="U3.pin3" />
      <trace name="N2" from="U2.pin2" to="U3.pin4" />
      <differentialpair
        name="override"
        positiveConnection="P2"
        negativeConnection="N2"
        maxLengthSkew={0.042}
      />
    </board>,
  )
  circuit.render()
  expect(circuit.db.source_bus.list()).toHaveLength(2)
  const { simpleRouteJson } = getSimpleRouteJsonFromCircuitJson({
    circuitJson: circuit.getCircuitJson(),
  })
  expect(simpleRouteJson.differentialPairs).toHaveLength(2)
  expect(
    simpleRouteJson.differentialPairs
      ?.map((pair) => pair.lengthTolerance)
      .sort(),
  ).toEqual([0.042, 0.1])
})

test("crossed pins and branched destinations are diagnosed while single-ended wiring is ignored", () => {
  const { circuit } = getTestFixture()
  circuit.add(
    <board width={30} height={20} routingDisabled schematicDisabled>
      <chip name="U1" footprint="soic8" pinAttributes={pins} />
      <chip name="U2" footprint="soic8" pinAttributes={pins} />
      <chip name="U3" footprint="soic8" pinAttributes={pins} />
      <chip name="U4" footprint="soic8" pinAttributes={pins} />
      <trace from="U1.pin1" to="U2.pin2" />
      <trace from="U1.pin2" to="U2.pin1" />
      <trace from="U3.pin1" to="U2.pin3" />
      <trace from="U3.pin1" to="U2.pin4" />
      <trace from="U3.pin2" to="U2.pin5" />
      <trace from="U4.pin1" to="U2.pin6" />
    </board>,
  )
  circuit.render()
  expect(circuit.db.source_bus.list()).toEqual([])
  const warnings = circuit.db.source_property_ignored_warning
    .list()
    .map((w) => w.message)
    .join("\n")
  expect(warnings).toContain("U1.USB")
  expect(warnings).toContain("U3.USB")
  expect(warnings).not.toContain("U4.USB")
})
