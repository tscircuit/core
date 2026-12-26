import { expect, test } from "bun:test"
import { getSimpleRouteJsonFromCircuitJson } from "lib/utils/autorouting/getSimpleRouteJsonFromCircuitJson"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("SRJ carries max per-net minTraceClearance to connections and obstacles including unrouted nets", async () => {
  const { circuit } = getTestFixture()

  circuit.add(
    <board width="26mm" height="14mm" routingDisabled>
      <net name="HV_A" minTraceClearance="0.15mm" />
      <net name="HV_B" minTraceClearance="0.35mm" />
      <net name="SINGLE_HV" minTraceClearance="0.45mm" />
      <net name="PLAIN" />
      <resistor name="R1" resistance="1k" footprint="0402" pcbX={-7} pcbY={3} />
      <resistor name="R2" resistance="1k" footprint="0402" pcbX={7} pcbY={3} />
      <resistor
        name="R3"
        resistance="1k"
        footprint="0402"
        pcbX={-7}
        pcbY={-3}
      />
      <resistor name="R4" resistance="1k" footprint="0402" pcbX={7} pcbY={-3} />
      <trace from=".R1 > .pin1" to="net.HV_A" />
      <trace from=".R2 > .pin1" to="net.HV_B" />
      <trace from="net.HV_A" to="net.HV_B" />
      <trace from=".R3 > .pin1" to="net.PLAIN" />
      <trace from=".R4 > .pin1" to="net.PLAIN" />
      <trace from=".R3 > .pin2" to="net.SINGLE_HV" />
      <pcbnotetext
        text="HV_A+HV_B=0.35mm, SINGLE_HV=0.45mm, PLAIN=unset"
        pcbX={0}
        pcbY={-5.5}
        fontSize={0.5}
      />
    </board>,
  )

  await circuit.renderUntilSettled()

  const circuitJson = circuit.getCircuitJson()
  const { simpleRouteJson } = getSimpleRouteJsonFromCircuitJson({
    circuitJson,
  })

  const r1Pin1PortId = circuit.db.pcb_port.getWhere({
    source_port_id: circuit.db.source_port.getWhere({
      source_component_id: circuit.db.source_component.getWhere({ name: "R1" })!
        .source_component_id,
      name: "pin1",
    })!.source_port_id,
  })!.pcb_port_id

  const r3Pin1PortId = circuit.db.pcb_port.getWhere({
    source_port_id: circuit.db.source_port.getWhere({
      source_component_id: circuit.db.source_component.getWhere({ name: "R3" })!
        .source_component_id,
      name: "pin1",
    })!.source_port_id,
  })!.pcb_port_id

  const r3Pin2PortId = circuit.db.pcb_port.getWhere({
    source_port_id: circuit.db.source_port.getWhere({
      source_component_id: circuit.db.source_component.getWhere({ name: "R3" })!
        .source_component_id,
      name: "pin2",
    })!.source_port_id,
  })!.pcb_port_id

  const hvConnection = simpleRouteJson.connections.find((conn) =>
    conn.pointsToConnect.some((pt) => pt.pcb_port_id === r1Pin1PortId),
  )
  const plainConnection = simpleRouteJson.connections.find((conn) =>
    conn.pointsToConnect.some((pt) => pt.pcb_port_id === r3Pin1PortId),
  )
  const singleHvObstacle = simpleRouteJson.obstacles.find(
    (obs) => obs.circuitJsonMetadata?.pcb_port_id === r3Pin2PortId,
  )
  const hvObstacle = simpleRouteJson.obstacles.find(
    (obs) => obs.circuitJsonMetadata?.pcb_port_id === r1Pin1PortId,
  )
  const plainObstacle = simpleRouteJson.obstacles.find(
    (obs) => obs.circuitJsonMetadata?.pcb_port_id === r3Pin1PortId,
  )

  // Merged electrical net HV_A (0.15mm) + HV_B (0.35mm) takes max = 0.35mm.
  expect(hvConnection?.minTraceClearance).toBeCloseTo(0.35, 6)
  expect(hvObstacle?.minTraceClearance).toBeCloseTo(0.35, 6)
  // Unrouted single-pad net SINGLE_HV still carries 0.45mm on its obstacle.
  expect(singleHvObstacle?.minTraceClearance).toBeCloseTo(0.45, 6)
  // Net without minTraceClearance keeps the field absent.
  expect(plainConnection?.minTraceClearance).toBeUndefined()
  expect(plainObstacle?.minTraceClearance).toBeUndefined()
  expect("minTraceClearance" in plainConnection!).toBe(false)
  expect("minTraceClearance" in plainObstacle!).toBe(false)

  expect(circuit).toMatchPcbSnapshot(import.meta.path)
})
