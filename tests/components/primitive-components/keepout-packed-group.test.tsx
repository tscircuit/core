import { expect, test } from "bun:test"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("keepout inside a packed group moves with the group", async () => {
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
          shape="circle"
          radius="2mm"
          layers={["top", "bottom"]}
          allowPlacements
          allowTraces
        />
      </group>
      <trace from=".R1 > .pin2" to=".R2 > .pin1" />
      <trace from=".R2 > .pin2" to=".R3 > .pin1" />
    </board>,
  )

  await circuit.renderUntilSettled()

  const keepouts = circuit.db.pcb_keepout.list()
  expect(keepouts).toHaveLength(3)

  for (const [groupName, resistorName] of [
    ["GA", "R1"],
    ["GB", "R2"],
    ["GC", "R3"],
  ] as const) {
    const sourceGroup = circuit.db.source_group.getWhere({ name: groupName })!
    const pcbGroup = circuit.db.pcb_group.getWhere({
      source_group_id: sourceGroup.source_group_id,
    })!
    const sourceComponent = circuit.db.source_component.getWhere({
      name: resistorName,
    })!
    const pcbComponent = circuit.db.pcb_component.getWhere({
      source_component_id: sourceComponent.source_component_id,
    })!
    const keepout = keepouts.find(
      (k) => k.pcb_group_id === pcbGroup.pcb_group_id,
    )

    expect(keepout).toBeDefined()
    expect(keepout!.shape).not.toBe("outline")
    if (keepout!.shape !== "outline") {
      expect(keepout!.center.x).toBeCloseTo(pcbComponent.center.x, 3)
      expect(keepout!.center.y).toBeCloseTo(pcbComponent.center.y, 3)
    }
  }

  // Confirm groups actually packed apart rather than all remaining at origin
  const uniqueCenters = new Set(
    keepouts.map((k) =>
      k.shape !== "outline"
        ? `${k.center.x.toFixed(2)},${k.center.y.toFixed(2)}`
        : "",
    ),
  )
  expect(uniqueCenters.size).toBe(3)
})

test("standalone mechanical hole in packed group stays fixed while keepout moves", async () => {
  const { circuit } = getTestFixture()

  circuit.add(
    <board width="30mm" height="20mm" pcbPack pcbPackGap="2mm" routingDisabled>
      <group name="GA">
        <resistor name="R1" resistance="1k" footprint="1206" />
        <keepout
          shape="rect"
          width="6mm"
          height="3mm"
          layers={["top"]}
          allowPlacements
          allowTraces
        />
      </group>
      <group name="GB">
        <resistor name="R2" resistance="1k" footprint="1206" />
        <hole pcbX={0} pcbY={-6} diameter="2mm" />
        <keepout
          shape="rect"
          width="6mm"
          height="3mm"
          layers={["top"]}
          allowPlacements
          allowTraces
        />
      </group>
      <trace from=".R1 > .pin2" to=".R2 > .pin1" />
    </board>,
  )

  await circuit.renderUntilSettled()

  const holes = circuit.db.pcb_hole.list()
  expect(holes).toHaveLength(1)
  expect(holes[0]!.x).toBeCloseTo(0, 3)
  expect(holes[0]!.y).toBeCloseTo(-6, 3)
})

test("rectangular keepout swaps dimensions consistently on a 90-degree rotated packed board", async () => {
  const { circuit } = getTestFixture()

  circuit.add(
    <board
      width="30mm"
      height="20mm"
      pcbRotation={90}
      pcbPack
      pcbPackGap="2mm"
      routingDisabled
    >
      <group name="GA">
        <resistor name="R1" resistance="1k" footprint="1206" />
        <keepout
          shape="rect"
          width="6mm"
          height="2mm"
          layers={["top"]}
          allowPlacements
          allowTraces
        />
      </group>
    </board>,
  )

  await circuit.renderUntilSettled()

  const keepout = circuit.db.pcb_keepout.list()[0]
  expect(keepout).toBeDefined()
  expect(keepout?.shape).toBe("rect")
  if (keepout?.shape === "rect") {
    // Keepout starts rotated 90 deg before layout (2x6), then transformMatrix
    // applies the board's 90-deg global transform again (matching pcb_component).
    expect(keepout.width).toBeCloseTo(6, 3)
    expect(keepout.height).toBeCloseTo(2, 3)
  }
})

test("rectangular keepout preserves filled coverage on a 60-degree rotated packed board", async () => {
  const { circuit } = getTestFixture()

  circuit.add(
    <board
      width="30mm"
      height="20mm"
      pcbRotation={60}
      pcbPack
      pcbPackGap="2mm"
      routingDisabled
    >
      <group name="GA" pcbRotation={-60}>
        <resistor name="R1" resistance="1k" footprint="1206" />
        <keepout
          shape="rect"
          width="6mm"
          height="2mm"
          layers={["top"]}
          allowPlacements
          allowTraces
        />
      </group>
    </board>,
  )

  await circuit.renderUntilSettled()

  const keepout = circuit.db.pcb_keepout.list()[0]
  expect(keepout).toBeDefined()
  expect(keepout?.shape).toBe("rect")
  if (keepout?.shape === "rect") {
    // At 60 degrees, the AABB of a 6x2 rect is (6*cos60 + 2*sin60) x (6*sin60 + 2*cos60)
    const expectedWidth = 6 * Math.cos(Math.PI / 3) + 2 * Math.sin(Math.PI / 3)
    const expectedHeight = 6 * Math.sin(Math.PI / 3) + 2 * Math.cos(Math.PI / 3)
    expect(keepout.width).toBeCloseTo(expectedWidth, 3)
    expect(keepout.height).toBeCloseTo(expectedHeight, 3)
  }
})

test("rectangular keepout composes pre-layout group rotation with board rotation (60 deg board, -120 deg group)", async () => {
  const { circuit } = getTestFixture()

  circuit.add(
    <board
      width="30mm"
      height="20mm"
      pcbRotation={60}
      pcbPack
      pcbPackGap="2mm"
      routingDisabled
    >
      <group name="GA" pcbRotation={-120}>
        <resistor name="R1" resistance="1k" footprint="1206" />
        <keepout
          shape="rect"
          width="6mm"
          height="2mm"
          layers={["top"]}
          allowPlacements
          allowTraces
        />
      </group>
    </board>,
  )

  await circuit.renderUntilSettled()

  const keepout = circuit.db.pcb_keepout.list()[0]
  expect(keepout).toBeDefined()
  expect(keepout?.shape).toBe("rect")
  if (keepout?.shape === "rect") {
    // Pre-layout net angle is 60 + (-120) = -60 deg; transformMatrix applies +60 deg -> 0 deg net
    expect(keepout.width).toBeCloseTo(6, 3)
    expect(keepout.height).toBeCloseTo(2, 3)
  }
})

test("rectangular keepout preserves transformed corners across nested multi-pass packing", async () => {
  const { circuit } = getTestFixture()

  circuit.add(
    <board width="40mm" height="30mm" pcbPack pcbPackGap="2mm" routingDisabled>
      <group name="Outer" pcbRotation={90} pcbPack pcbPackGap="1mm">
        <group name="Inner">
          <resistor name="R1" resistance="1k" footprint="1206" />
          <keepout
            shape="rect"
            width="6mm"
            height="2mm"
            layers={["top"]}
            allowPlacements
            allowTraces
          />
        </group>
      </group>
      <resistor name="R2" resistance="1k" footprint="1206" />
      <trace from=".R1 > .pin2" to=".R2 > .pin1" />
    </board>,
  )

  await circuit.renderUntilSettled()

  const keepout = circuit.db.pcb_keepout.list()[0]
  const r1Source = circuit.db.source_component.getWhere({ name: "R1" })!
  const r1Pcb = circuit.db.pcb_component.getWhere({
    source_component_id: r1Source.source_component_id,
  })!
  expect(keepout).toBeDefined()
  expect(keepout?.shape).toBe("rect")
  if (keepout?.shape === "rect") {
    expect(keepout.center.x).toBeCloseTo(r1Pcb.center.x, 3)
    expect(keepout.center.y).toBeCloseTo(r1Pcb.center.y, 3)
    // Pass 1 (Outer 90 deg) rotates initial 90 deg -> 180 deg (6x2); pass 2 (Board 0 deg) keeps 6x2
    expect(keepout.width).toBeCloseTo(6, 3)
    expect(keepout.height).toBeCloseTo(2, 3)
  }
})
