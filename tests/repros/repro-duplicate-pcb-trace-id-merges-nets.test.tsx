import { expect, test } from "bun:test"
import { getFullConnectivityMapFromCircuitJson } from "circuit-json-to-connectivity-map"
import type { SimpleRouteJson } from "lib/utils/autorouting/SimpleRouteJson"
import { createBasicAutorouter } from "tests/fixtures/createBasicAutorouter"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

// Repro: a custom autorouter returns the VCC trace and the GND trace with the
// SAME pcb_trace_id. Core keeps that id, and the connectivity map then treats
// the two traces as one, so VCC and GND become one net. The copper never
// touches, and no error mentions the duplicate id.
test("repro: two traces with the same pcb_trace_id merge VCC and GND", async () => {
  const { circuit } = getTestFixture()

  circuit.add(
    <board
      width="20mm"
      height="10mm"
      autorouter={{
        algorithmFn: createBasicAutorouter(async (srj: SimpleRouteJson) =>
          // one straight wire per net, every wire gets the same id
          srj.connections.map((connection) => {
            const [a, b] = connection.pointsToConnect
            return {
              type: "pcb_trace" as const,
              pcb_trace_id: "same_id",
              connection_name: connection.name,
              route: [
                {
                  route_type: "wire" as const,
                  x: a.x,
                  y: a.y,
                  width: 0.2,
                  layer: "top",
                },
                {
                  route_type: "wire" as const,
                  x: b.x,
                  y: b.y,
                  width: 0.2,
                  layer: "top",
                },
              ],
            }
          }),
        ),
      }}
    >
      <resistor
        name="R1"
        resistance="1k"
        footprint="0603"
        pcbX={-4}
        pcbY={0}
        pcbRotation={90}
      />
      <resistor
        name="R2"
        resistance="1k"
        footprint="0603"
        pcbX={4}
        pcbY={0}
        pcbRotation={90}
      />
      <trace from=".R1 > .pin1" to="net.VCC" />
      <trace from=".R2 > .pin1" to="net.VCC" />
      <trace from=".R1 > .pin2" to="net.GND" />
      <trace from=".R2 > .pin2" to="net.GND" />

      <silkscreentext
        text='both traces: pcb_trace_id="same_id"'
        pcbX={0}
        pcbY={4}
        fontSize="0.6mm"
      />
      <silkscreentext text="GND trace" pcbX={0} pcbY={1.5} fontSize="0.6mm" />
      <silkscreentext text="VCC trace" pcbX={0} pcbY={-1.5} fontSize="0.6mm" />
      <silkscreentext
        text="copper never touches, but VCC + GND = one net"
        pcbX={0}
        pcbY={-4}
        fontSize="0.6mm"
      />
    </board>,
  )

  await circuit.renderUntilSettled()

  const circuitJson = circuit.getCircuitJson()
  const traceIds = circuit.db.pcb_trace.list().map((t) => t.pcb_trace_id)
  expect(traceIds).toEqual(["same_id", "same_id"])

  const netId = (name: string) =>
    circuit.db.source_net.list().find((net) => net.name === name)!.source_net_id
  const connectivity = getFullConnectivityMapFromCircuitJson(circuitJson)
  const vccNet = connectivity.getNetConnectedToId(netId("VCC"))
  const gndNet = connectivity.getNetConnectedToId(netId("GND"))

  // BUG: VCC and GND should be different nets. Flip this to `not.toBe` once fixed.
  expect(vccNet).toBe(gndNet)

  expect(circuit).toMatchPcbSnapshot(import.meta.path)
})
