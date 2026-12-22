import { test, expect } from "bun:test"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("Keepout component rendering", () => {
  const { circuit } = getTestFixture()

  circuit.add(
    <board width="30mm" height="20mm">
      <keepout shape="rect" width="5mm" height="3mm" pcbX="-10mm" pcbY="0mm" />
      <keepout shape="circle" radius="2mm" pcbX="0mm" pcbY="0mm" />
    </board>,
  )

  circuit.render()

  expect(circuit.getCircuitJson()).toMatchPcbSnapshot(import.meta.path)
})

test("Keepout supports layer and layers props", () => {
  const { circuit } = getTestFixture()

  circuit.add(
    <board width="30mm" height="20mm">
      <keepout
        shape="rect"
        layer="bottom"
        width="5mm"
        height="3mm"
        pcbX="-10mm"
        pcbY="0mm"
      />
      <keepout
        shape="circle"
        layers={["top", "bottom"]}
        radius="2mm"
        pcbX="0mm"
        pcbY="0mm"
      />
    </board>,
  )

  circuit.render()

  const keepouts = circuit
    .getCircuitJson()
    .filter((elm) => elm.type === "pcb_keepout")

  expect(keepouts).toHaveLength(2)
  expect(keepouts[0]).toMatchObject({
    type: "pcb_keepout",
    shape: "rect",
    layers: ["bottom"],
  })
  expect(keepouts[1]).toMatchObject({
    type: "pcb_keepout",
    shape: "circle",
    layers: ["top", "bottom"],
  })
})

test("Keepout inside a packed group moves with its group", () => {
  const { circuit } = getTestFixture()

  circuit.add(
    <board width="30mm" height="20mm" pcbPack pcbPackGap="2mm" routingDisabled>
      <group name="GA">
        <resistor name="R1" resistance="1k" footprint="1206" />
        <keepout
          shape="rect"
          width="6mm"
          height="3mm"
          layers={["top", "bottom"]}
          allowPlacements
          allowTraces
        />
      </group>
      <group name="GB">
        <resistor name="R2" resistance="1k" footprint="1206" />
        <keepout
          shape="rect"
          width="6mm"
          height="3mm"
          layers={["top", "bottom"]}
          allowPlacements
          allowTraces
        />
      </group>
      <group name="GC">
        <resistor name="R3" resistance="1k" footprint="1206" />
        <keepout
          shape="rect"
          width="6mm"
          height="3mm"
          layers={["top", "bottom"]}
          allowPlacements
          allowTraces
        />
      </group>
      <trace from=".R1 > .pin2" to=".R2 > .pin1" />
      <trace from=".R2 > .pin2" to=".R3 > .pin1" />
    </board>,
  )

  circuit.render()

  const cj = circuit.getCircuitJson()
  const pcbGroups = cj.filter((elm) => elm.type === "pcb_group")
  const pcbKeepouts = cj.filter((elm) => elm.type === "pcb_keepout")
  const pcbComponents = cj.filter((elm) => elm.type === "pcb_component")

  expect(pcbGroups).toHaveLength(3)
  expect(pcbKeepouts).toHaveLength(3)
  expect(pcbComponents).toHaveLength(3)

  for (const group of pcbGroups) {
    const comp = pcbComponents.find(
      (c) => c.pcb_group_id === group.pcb_group_id,
    )
    const keepout = pcbKeepouts.find(
      (k) => k.pcb_group_id === group.pcb_group_id,
    )
    expect(comp).toBeDefined()
    expect(keepout).toBeDefined()
    if (!keepout || keepout.shape === "outline") {
      throw new Error("Expected rect keepout with center")
    }
    expect(keepout.center.x).toBeCloseTo(comp!.center.x, 2)
    expect(keepout.center.y).toBeCloseTo(comp!.center.y, 2)
  }
})
