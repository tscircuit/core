import { expect, test } from "bun:test"
import { getBoundFromCenteredRect } from "@tscircuit/math-utils"
import type { SchematicComponent } from "circuit-json"
import { getSchematicComponentWithTextBounds } from "lib/utils/schematic/getSchematicComponentWithTextBounds"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

function getComponentBounds(
  db: ReturnType<typeof getTestFixture>["circuit"]["db"],
  component: SchematicComponent,
) {
  return (
    getSchematicComponentWithTextBounds({
      db,
      schematicComponent: component,
    }) ??
    getBoundFromCenteredRect({
      center: component.center,
      width: component.size.width,
      height: component.size.height,
    })
  )
}

function boundsOverlap(
  a: { minX: number; maxX: number; minY: number; maxY: number },
  b: { minX: number; maxX: number; minY: number; maxY: number },
): boolean {
  return (
    a.minX < b.maxX && a.maxX > b.minX && a.minY < b.maxY && a.maxY > b.minY
  )
}

test("schematic auto-layout separates groups nested under separate PCB groups on a shared sheet (#5573)", async () => {
  const { circuit } = getTestFixture()

  circuit.add(
    <board width={25} height={15} schAutoLayoutEnabled routingDisabled>
      <schematicsheet name="main" sheetIndex={1} />
      <group name="Left" pcbX={-6} schAutoLayoutEnabled>
        <group name="A" schSheetName="main" schAutoLayoutEnabled>
          <resistor name="R1" resistance="1k" schSheetName="main" />
        </group>
      </group>
      <group name="Right" pcbX={6} schAutoLayoutEnabled>
        <group name="B" schSheetName="main" schAutoLayoutEnabled>
          <resistor name="R2" resistance="1k" schSheetName="main" />
        </group>
      </group>
    </board>,
  )

  await circuit.renderUntilSettled()

  const r1Source = circuit.db.source_component.getWhere({ name: "R1" })!
  const r2Source = circuit.db.source_component.getWhere({ name: "R2" })!
  const r1Sch = circuit.db.schematic_component.getWhere({
    source_component_id: r1Source.source_component_id,
  })!
  const r2Sch = circuit.db.schematic_component.getWhere({
    source_component_id: r2Source.source_component_id,
  })!

  // R1 and R2 must be placed at disjoint schematic locations
  const r1Bounds = getComponentBounds(circuit.db, r1Sch)
  const r2Bounds = getComponentBounds(circuit.db, r2Sch)
  expect(boundsOverlap(r1Bounds, r2Bounds)).toBe(false)

  // Nested schematic_group centers (A and B) must shift with their components
  const groupASource = circuit.db.source_group.getWhere({ name: "A" })!
  const groupBSource = circuit.db.source_group.getWhere({ name: "B" })!
  const groupASch = circuit.db.schematic_group.getWhere({
    source_group_id: groupASource.source_group_id,
  })!
  const groupBSch = circuit.db.schematic_group.getWhere({
    source_group_id: groupBSource.source_group_id,
  })!
  expect(groupASch.center).not.toEqual(groupBSch.center)

  // Ports must stay attached to their shifted components
  for (const schComp of [r1Sch, r2Sch]) {
    const ports = circuit.db.schematic_port.list({
      schematic_component_id: schComp.schematic_component_id,
    })
    expect(ports.length).toBeGreaterThan(0)
    for (const port of ports) {
      expect(Math.abs(port.center.x - schComp.center.x)).toBeLessThan(1.5)
      expect(Math.abs(port.center.y - schComp.center.y)).toBeLessThan(1.5)
    }
  }
})

test("schematic auto-layout preserves PCB group placement while separating multi-component nested groups", async () => {
  const { circuit } = getTestFixture()

  circuit.add(
    <board width={30} height={18} schAutoLayoutEnabled routingDisabled>
      <schematicsheet name="main" sheetIndex={1} />
      <group name="Left" pcbX={-6} schAutoLayoutEnabled>
        <group name="A" schSheetName="main" schAutoLayoutEnabled>
          <resistor
            name="R1"
            resistance="1k"
            footprint="0402"
            schSheetName="main"
          />
          <capacitor
            name="C1"
            capacitance="100nF"
            footprint="0402"
            schSheetName="main"
          />
          <trace from=".R1 > .pin2" to=".C1 > .pin1" />
        </group>
      </group>
      <group name="Right" pcbX={6} schAutoLayoutEnabled>
        <group name="B" schSheetName="main" schAutoLayoutEnabled>
          <resistor
            name="R2"
            resistance="1k"
            footprint="0402"
            schSheetName="main"
          />
          <capacitor
            name="C2"
            capacitance="100nF"
            footprint="0402"
            schSheetName="main"
          />
          <trace from=".R2 > .pin2" to=".C2 > .pin1" />
        </group>
      </group>
    </board>,
  )

  await circuit.renderUntilSettled()

  const getSchByName = (name: string) => {
    const src = circuit.db.source_component.getWhere({ name })!
    return circuit.db.schematic_component.getWhere({
      source_component_id: src.source_component_id,
    })!
  }
  const getPcbByName = (name: string) => {
    const src = circuit.db.source_component.getWhere({ name })!
    return circuit.db.pcb_component.getWhere({
      source_component_id: src.source_component_id,
    })!
  }

  // PCB placement under Left (pcbX=-6) vs Right (pcbX=6) must be preserved
  expect(getPcbByName("R1").center.x).toBeLessThan(0)
  expect(getPcbByName("C1").center.x).toBeLessThan(0)
  expect(getPcbByName("R2").center.x).toBeGreaterThan(0)
  expect(getPcbByName("C2").center.x).toBeGreaterThan(0)

  // Every component in Left/A must be disjoint from every component in Right/B on the schematic
  const leftSch = [getSchByName("R1"), getSchByName("C1")]
  const rightSch = [getSchByName("R2"), getSchByName("C2")]
  for (const l of leftSch) {
    for (const r of rightSch) {
      expect(
        boundsOverlap(
          getComponentBounds(circuit.db, l),
          getComponentBounds(circuit.db, r),
        ),
      ).toBe(false)
    }
  }
})

test("multi-sheet nested PCB groups lay out each sheet independently without cross-sheet interference", async () => {
  const { circuit } = getTestFixture()

  circuit.add(
    <board width={30} height={18} schAutoLayoutEnabled routingDisabled>
      <schematicsheet name="sheet1" sheetIndex={1} />
      <schematicsheet name="sheet2" sheetIndex={2} />
      <group name="Left" pcbX={-6} schAutoLayoutEnabled>
        <group name="A1" schSheetName="sheet1" schAutoLayoutEnabled>
          <resistor name="R1" resistance="1k" schSheetName="sheet1" />
        </group>
        <group name="A2" schSheetName="sheet2" schAutoLayoutEnabled>
          <resistor name="R3" resistance="1k" schSheetName="sheet2" />
        </group>
      </group>
      <group name="Right" pcbX={6} schAutoLayoutEnabled>
        <group name="B1" schSheetName="sheet1" schAutoLayoutEnabled>
          <resistor name="R2" resistance="1k" schSheetName="sheet1" />
        </group>
        <group name="B2" schSheetName="sheet2" schAutoLayoutEnabled>
          <resistor name="R4" resistance="1k" schSheetName="sheet2" />
        </group>
      </group>
    </board>,
  )

  await circuit.renderUntilSettled()

  const getSchByName = (name: string) => {
    const src = circuit.db.source_component.getWhere({ name })!
    return circuit.db.schematic_component.getWhere({
      source_component_id: src.source_component_id,
    })!
  }

  const r1 = getSchByName("R1")
  const r2 = getSchByName("R2")
  const r3 = getSchByName("R3")
  const r4 = getSchByName("R4")

  expect(r1.schematic_sheet_id).toBe(r2.schematic_sheet_id)
  expect(r3.schematic_sheet_id).toBe(r4.schematic_sheet_id)
  expect(r1.schematic_sheet_id).not.toBe(r3.schematic_sheet_id)

  expect(
    boundsOverlap(
      getComponentBounds(circuit.db, r1),
      getComponentBounds(circuit.db, r2),
    ),
  ).toBe(false)
  expect(
    boundsOverlap(
      getComponentBounds(circuit.db, r3),
      getComponentBounds(circuit.db, r4),
    ),
  ).toBe(false)
})
