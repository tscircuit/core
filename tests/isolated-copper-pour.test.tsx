import { expect, test } from "bun:test"
import { Circuit } from "../index"

test("isolated copper coexists with a connected pour without creating nets", async () => {
  const circuit = new Circuit()
  circuit.add(
    <board width={12} height={12}>
      <copperpour layer="bottom" connectsTo="net.GND" />
      <copperpour layer="top" connectsTo={null} />
    </board>,
  )
  await circuit.renderUntilSettled()
  const db = circuit.getCircuitJson()
  const nets = db.filter((e) => e.type === "source_net")
  expect(nets.map((net) => net.name)).toEqual(["GND"])
  const pours = db.filter((e) => e.type === "pcb_copper_pour")
  expect(pours).toHaveLength(2)
  expect(pours.find((p) => p.layer === "bottom")?.source_net_id).toBe(
    nets[0]!.source_net_id,
  )
  expect(pours.find((p) => p.layer === "top")!.source_net_id).toBeUndefined()
})

test("isolated copper clears the plated annulus as well as the drill", async () => {
  const circuit = new Circuit()
  circuit.add(
    <board width={12} height={12}>
      <platedhole shape="circle" outerDiameter={4} holeDiameter={2} />
      <copperpour layer="top" connectsTo={null} clearance={0.25} />
    </board>,
  )
  await circuit.renderUntilSettled()
  const pour = circuit
    .getCircuitJson()
    .find((e) => e.type === "pcb_copper_pour")
  if (pour?.shape !== "brep") throw new Error("Missing copper geometry")
  expect(pour.brep_shape.inner_rings).toHaveLength(1)
  const ring = pour.brep_shape.inner_rings[0]!.vertices
  const radius = Math.max(...ring.map(({ x, y }) => Math.hypot(x, y)))
  expect(radius).toBeCloseTo(2.25, 1)
})
