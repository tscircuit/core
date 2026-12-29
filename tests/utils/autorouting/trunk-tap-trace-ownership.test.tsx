import { expect, test } from "bun:test"
import type { PcbTrace } from "circuit-json"
import { getSourceTraceIdForRoutedTrace } from "lib/components/primitive-components/Group/get-source-trace-id-for-routed-trace"
import type { Port } from "lib/components/primitive-components/Port"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("a tap routed from one end of a trunk does not take the trunk's source trace", async () => {
  const { circuit } = getTestFixture()
  circuit.add(
    <board width={16} height={10} schematicDisabled routingDisabled>
      <chip name="DRIVER" footprint="0402" pcbX={-4} />
      <chip name="RECEIVER" footprint="0402" pcbX={4} />
      <chip name="TERMINATION" footprint="0402" pcbX={4} pcbY={2} />
      <trace name="TRUNK" from=".DRIVER > .pin1" to=".RECEIVER > .pin1" />
      <net name="CLOCK" connectsTo={[".DRIVER > .pin1", ".RECEIVER > .pin1"]} />
      <trace name="TAP" from=".TERMINATION > .pin1" to="net.CLOCK" />
    </board>,
  )
  await circuit.renderUntilSettled()
  const driverPcbPort = circuit.db.pcb_port.get(
    circuit.firstChild!.selectOne<Port>(".DRIVER > .pin1")!.pcb_port_id!,
  )!
  const receiverPcbPort = circuit.db.pcb_port.get(
    circuit.firstChild!.selectOne<Port>(".RECEIVER > .pin1")!.pcb_port_id!,
  )!
  const terminationPcbPort = circuit.db.pcb_port.get(
    circuit.firstChild!.selectOne<Port>(".TERMINATION > .pin1")!.pcb_port_id!,
  )!
  const trunk = circuit.db.source_trace.getWhere({ name: "TRUNK" })!
  const routedTap: PcbTrace = {
    type: "pcb_trace",
    pcb_trace_id: "routed_tap",
    route: [
      {
        route_type: "wire",
        x: receiverPcbPort.x,
        y: receiverPcbPort.y,
        width: 0.15,
        layer: "top",
      },
      {
        route_type: "wire",
        x: terminationPcbPort.x,
        y: terminationPcbPort.y,
        width: 0.15,
        layer: "top",
      },
    ],
  }

  // The trunk has only one of its two ports on this copper. The pin-to-net
  // trace has all of its ports on it and owns it.
  const tapOwnerId = getSourceTraceIdForRoutedTrace({
    db: circuit.db,
    trace: routedTap,
  })
  expect(tapOwnerId).not.toBe(trunk.source_trace_id)
  expect(
    circuit.db.source_trace.get(tapOwnerId!)!.connected_source_net_ids,
  ).toEqual([circuit.db.source_net.getWhere({ name: "CLOCK" })!.source_net_id])

  // Copper between both trunk ports is still the trunk's.
  const routedTrunk: PcbTrace = {
    type: "pcb_trace",
    pcb_trace_id: "routed_trunk",
    route: [
      {
        route_type: "wire",
        x: driverPcbPort.x,
        y: driverPcbPort.y,
        width: 0.15,
        layer: "top",
      },
      {
        route_type: "wire",
        x: receiverPcbPort.x,
        y: receiverPcbPort.y,
        width: 0.15,
        layer: "top",
      },
    ],
  }
  expect(
    getSourceTraceIdForRoutedTrace({ db: circuit.db, trace: routedTrunk }),
  ).toBe(trunk.source_trace_id)
})
