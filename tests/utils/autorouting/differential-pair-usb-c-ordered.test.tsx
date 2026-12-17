import { expect, test } from "bun:test"
import { getSimpleRouteJsonFromCircuitJson } from "lib/utils/autorouting/getSimpleRouteJsonFromCircuitJson"
import part from "tests/fixtures/assets/usb-c-C165948.circuit.json"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

async function renderPair(
  dp: string[],
  dm: string[],
  positiveConnection = "DP",
  negativeConnection = "DM",
) {
  const { circuit } = getTestFixture()
  circuit.add(
    <board
      width={28}
      height={14}
      schematicDisabled
      routingDisabled
      partsEngine={{
        findPart: async () => ({}),
        fetchPartCircuitJson: async () => part as any,
      }}
    >
      <connector
        name="J1"
        standard="usb_c"
        supplierPartNumbers={{ jlcpcb: ["C165948"] }}
        pcbX={-8}
        pcbRotation={-90}
      />
      <chip name="U1" doNotPlace footprint="soic8" pcbX={8} />
      <trace name="DP" path={dp} />
      <trace name="DM" path={dm} />
      <differentialpair
        positiveConnection={positiveConnection}
        negativeConnection={negativeConnection}
        pcbTraceGap={0.12}
        maxLengthSkew={0.05}
        maxUncoupledLength={0.5}
      />
    </board>,
  )
  await circuit.renderUntilSettled()
  return circuit
}

test.each([
  [
    ["J1.DP1", "J1.DP2", "U1.pin3"],
    ["J1.DM1", "J1.DM2", "U1.pin2"],
  ],
  [
    ["J1.DP2", "J1.DP1", "U1.pin3"],
    ["J1.DM2", "J1.DM1", "U1.pin2"],
  ],
])("couples the USB-C receiver hop for %j", async (dp, dm) => {
  const circuit = await renderPair(dp, dm)
  const bus = circuit.db.source_bus.list()[0]!
  expect(bus.differential_pair).toMatchObject({ coupled_hop_index: 1 })
  expect(bus.max_length_skew).toBe(0.05)
  const live = getSimpleRouteJsonFromCircuitJson({
    db: circuit.db,
    subcircuitComponent: circuit.firstChild!,
  }).simpleRouteJson
  const restored = getSimpleRouteJsonFromCircuitJson({
    circuitJson: circuit.getCircuitJson(),
  }).simpleRouteJson
  expect(live.differentialPairs).toEqual([
    {
      connectionNames: [bus.source_trace_ids[0]!, bus.source_trace_ids[1]!],
      lengthTolerance: 0.05,
      traceGap: 0.12,
      maxUncoupledLength: 0.5,
      coupledHopIndex: 1,
    },
  ])
  expect(restored.differentialPairs).toEqual(live.differentialPairs)
  expect(restored.connections.map((c) => c.path)).toEqual(
    live.connections.map((c) => c.path),
  )
})

test("rejects crossed USB-C contact order", async () => {
  await expect(
    renderPair(
      ["J1.DP1", "J1.DP2", "U1.pin3"],
      ["J1.DM2", "J1.DM1", "U1.pin2"],
    ),
  ).rejects.toThrow("same order")
})

test("rejects reversed polarity on USB-C data paths", async () => {
  await expect(
    renderPair(
      ["J1.DP1", "J1.DP2", "U1.pin3"],
      ["J1.DM1", "J1.DM2", "U1.pin2"],
      "DM",
      "DP",
    ),
  ).rejects.toThrow("positiveConnection must use USB-C DP")
})
