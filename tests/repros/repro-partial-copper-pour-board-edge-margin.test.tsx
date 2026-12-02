import { expect, test } from "bun:test"
import { findFloatingCopper } from "lib/utils/copper-pour-connectivity/find-floating-copper"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("board edge margin on a partial copper pour", async () => {
  const { circuit } = getTestFixture()
  circuit.add(
    <board width={10} height={8} routingDisabled>
      <testpoint
        name="TP1"
        footprintVariant="pad"
        pcbX={-0.2}
        padDiameter={1}
      />
      <testpoint name="TP2" footprintVariant="pad" pcbX={2} padDiameter={1} />
      <net name="VDD" connectsTo={["TP1.pin1", "TP2.pin1"]} />
      <copperpour
        connectsTo="net.VDD"
        layer="top"
        boardEdgeMargin={1}
        outline={[
          { x: 0, y: -3 },
          { x: 5, y: -3 },
          { x: 5, y: 3 },
          { x: 0, y: 3 },
        ]}
      />
    </board>,
  )
  await circuit.renderUntilSettled()

  const [pour] = circuit.db.pcb_copper_pour.list()
  if (pour?.shape !== "brep") throw new Error("Expected a BRep copper pour")
  const pourXs = pour.brep_shape.outer_ring.vertices.map(({ x }) => x)
  expect(Math.min(...pourXs)).toBe(1)
  expect(Math.max(...pourXs)).toBe(4)

  const { copperConnectedPointGroups } = findFloatingCopper(
    circuit.getCircuitJson(),
  )
  const ports = circuit.db.pcb_port.list()
  expect(ports).toHaveLength(2)
  expect(
    copperConnectedPointGroups.some((group) =>
      ports.every((port) => group.includes(port.pcb_port_id)),
    ),
  ).toBe(false)
  await expect(circuit).toMatchPcbSnapshot(import.meta.path)
})
