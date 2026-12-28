import { expect, test } from "bun:test"
import type { PcbSmtPadCircle } from "circuit-json"
import type { Keepout } from "lib/components/primitive-components/Keepout"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("keepout inside flipped footprints flips outer layers and swaps rect dimensions on 90/270 degree rotations", async () => {
  const { circuit } = getTestFixture()
  circuit.add(
    <board width={44} height={24} layers={4} routingDisabled schematicDisabled>
      {([0, 90, 180, 270] as const).map((pcbRotation, index) => (
        <chip
          key={`bot_${pcbRotation}`}
          name={`U${index}`}
          layer="bottom"
          pcbX={-15 + index * 10}
          pcbY={4}
          pcbRotation={pcbRotation}
          footprint={
            <footprint>
              <smtpad
                shape="circle"
                radius={0.3}
                pcbX={1.5}
                pcbY={0.8}
                layer="top"
                portHints={["1"]}
              />
              <keepout
                shape="rect"
                width={5}
                height={2}
                pcbX={1.5}
                pcbY={0.8}
                layer="top"
              />
              <keepout
                shape="circle"
                radius={0.9}
                pcbX={-1.2}
                pcbY={-0.6}
                layers={["top", "inner1"]}
              />
            </footprint>
          }
        />
      ))}
      <chip
        name="U_TOP_270"
        layer="top"
        pcbX={0}
        pcbY={-6}
        pcbRotation={270}
        footprint={
          <footprint>
            <smtpad
              shape="circle"
              radius={0.3}
              pcbX={1}
              pcbY={0.5}
              layer="top"
              portHints={["1"]}
            />
            <keepout
              shape="rect"
              width={6}
              height={2}
              pcbX={1}
              pcbY={0.5}
              layer="top"
            />
          </footprint>
        }
      />
    </board>,
  )

  await circuit.renderUntilSettled()

  const components = circuit.db.pcb_component.list()
  const pads = circuit.db.pcb_smtpad.list() as PcbSmtPadCircle[]
  const keepouts = circuit.db.pcb_keepout.list()
  expect(keepouts).toHaveLength(9)

  for (const [index, rotation] of ([0, 90, 180, 270] as const).entries()) {
    const comp = components[index]!
    const pad = pads.find((p) => p.pcb_component_id === comp.pcb_component_id)!
    const compKeepouts = keepouts.filter(
      (k) => k.pcb_component_id === comp.pcb_component_id,
    )
    const rectKeepout = compKeepouts.find((k) => k.shape === "rect")!
    const circleKeepout = compKeepouts.find((k) => k.shape === "circle")!
    if (rectKeepout.shape !== "rect") throw new Error("Expected rect keepout")

    expect(rectKeepout.layers).toEqual(["bottom"])
    expect(circleKeepout.layers).toEqual(["bottom", "inner1"])
    expect(rectKeepout.center.x).toBeCloseTo(pad.x, 7)
    expect(rectKeepout.center.y).toBeCloseTo(pad.y, 7)

    const expectSwapped = rotation === 90 || rotation === 270
    expect(rectKeepout.width).toBe(expectSwapped ? 2 : 5)
    expect(rectKeepout.height).toBe(expectSwapped ? 5 : 2)
  }

  const top270Comp = components[4]!
  const top270Keepout = keepouts.find(
    (k) => k.pcb_component_id === top270Comp.pcb_component_id,
  )!
  if (top270Keepout.shape !== "rect") throw new Error("Expected rect keepout")
  expect(top270Keepout.layers).toEqual(["top"])
  expect(top270Keepout.width).toBe(2)
  expect(top270Keepout.height).toBe(6)

  await expect(circuit).toMatchPcbSnapshot(import.meta.path)

  // Verify _moveCircuitJsonElements and removePcbPrimitiveRender lifecycle
  const keepoutPrim = circuit.selectAll("keepout")[0] as unknown as Keepout
  const idBefore = keepoutPrim.pcb_keepout_id!
  const recordBefore = circuit.db.pcb_keepout.get(idBefore)!
  if (!("center" in recordBefore)) throw new Error("Expected centered keepout")
  const centerBefore = { ...recordBefore.center }
  keepoutPrim._moveCircuitJsonElements({ deltaX: 2.5, deltaY: -1.25 })
  const recordAfter = circuit.db.pcb_keepout.get(idBefore)!
  if (!("center" in recordAfter)) throw new Error("Expected centered keepout")
  expect(recordAfter.center).toEqual({
    x: centerBefore.x + 2.5,
    y: centerBefore.y - 1.25,
  })
  keepoutPrim.shouldBeRemoved = true
  keepoutPrim.runRenderPhase("PcbPrimitiveRender")
  expect(circuit.db.pcb_keepout.get(idBefore)).toBeNull()
  expect(circuit.db.pcb_keepout.list()).toHaveLength(8)
})
