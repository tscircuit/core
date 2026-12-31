import { expect, test } from "bun:test"
import type {
  AnyCircuitElement,
  CadComponent,
  PcbComponent,
} from "circuit-json"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

const normalizeAngle = (deg: number) => ((deg % 360) + 360) % 360

const expectAngleClose = (actual: number, expected: number, label: string) => {
  const diff = Math.abs(normalizeAngle(actual - expected))
  const wrapped = Math.min(diff, 360 - diff)
  expect(
    wrapped,
    `${label}: actual=${actual}, expected=${expected}`,
  ).toBeLessThan(0.05)
}

const getSnapshot = (circuitJson: AnyCircuitElement[]) => {
  const sourceById = new Map<string, string>()
  for (const el of circuitJson) {
    if (el.type === "source_component") {
      sourceById.set(el.source_component_id, el.name)
    }
  }

  const pcbCompById = new Map<string, { name: string; comp: PcbComponent }>()
  const pcbComps = new Map<string, PcbComponent>()
  for (const el of circuitJson) {
    if (el.type === "pcb_component") {
      const name = sourceById.get(el.source_component_id)
      if (!name) continue
      pcbCompById.set(el.pcb_component_id, { name, comp: el })
      pcbComps.set(name, el)
    }
  }

  const cadComps = new Map<string, CadComponent>()
  for (const el of circuitJson) {
    if (el.type === "cad_component") {
      const name = sourceById.get(el.source_component_id)
      if (name) cadComps.set(name, el)
    }
  }

  const portNameById = new Map<string, string>()
  for (const el of circuitJson) {
    if (el.type === "pcb_port" && el.pcb_component_id) {
      const src = pcbCompById.get(el.pcb_component_id)
      const sp = circuitJson.find(
        (s) =>
          s.type === "source_port" && s.source_port_id === el.source_port_id,
      )
      if (src && sp && sp.type === "source_port") {
        portNameById.set(el.pcb_port_id, `${src.name}.${sp.name}`)
      }
    }
  }

  const pads = new Map<
    string,
    { x: number; y: number; layer?: string; rotation?: number; shape: string }
  >()
  for (const el of circuitJson) {
    if (el.type === "pcb_smtpad" && el.pcb_port_id && el.shape !== "polygon") {
      const key = portNameById.get(el.pcb_port_id)
      if (key) {
        pads.set(key, {
          x: el.x,
          y: el.y,
          layer: el.layer,
          rotation: "ccw_rotation" in el ? el.ccw_rotation : undefined,
          shape: el.shape,
        })
      }
    } else if (el.type === "pcb_plated_hole" && el.pcb_port_id) {
      const key = portNameById.get(el.pcb_port_id)
      if (key) {
        pads.set(key, {
          x: el.x,
          y: el.y,
          shape: el.shape,
          rotation: "ccw_rotation" in el ? el.ccw_rotation : undefined,
        })
      }
    }
  }

  return { pcbComps, cadComps, pads }
}

const expectMatchesReference = (
  actualJson: AnyCircuitElement[],
  refJson: AnyCircuitElement[],
) => {
  const actual = getSnapshot(actualJson)
  const ref = getSnapshot(refJson)

  expect(Array.from(actual.pads.keys()).sort()).toEqual(
    Array.from(ref.pads.keys()).sort(),
  )
  for (const [key, refPad] of ref.pads) {
    const actPad = actual.pads.get(key)!
    expect(actPad.x, `${key}.x`).toBeCloseTo(refPad.x, 3)
    expect(actPad.y, `${key}.y`).toBeCloseTo(refPad.y, 3)
    expect(actPad.layer, `${key}.layer`).toBe(refPad.layer)
    if (refPad.rotation !== undefined || actPad.rotation !== undefined) {
      expectAngleClose(
        actPad.rotation ?? 0,
        refPad.rotation ?? 0,
        `${key}.ccw_rotation`,
      )
    }
  }

  expect(Array.from(actual.pcbComps.keys()).sort()).toEqual(
    Array.from(ref.pcbComps.keys()).sort(),
  )
  for (const [name, refComp] of ref.pcbComps) {
    const actComp = actual.pcbComps.get(name)!
    expect(actComp.layer, `${name}.pcb_component.layer`).toBe(refComp.layer)
    expect(actComp.center.x, `${name}.pcb_component.center.x`).toBeCloseTo(
      refComp.center.x,
      3,
    )
    expect(actComp.center.y, `${name}.pcb_component.center.y`).toBeCloseTo(
      refComp.center.y,
      3,
    )
    expectAngleClose(
      actComp.rotation,
      refComp.rotation,
      `${name}.pcb_component.rotation`,
    )
  }

  expect(Array.from(actual.cadComps.keys()).sort()).toEqual(
    Array.from(ref.cadComps.keys()).sort(),
  )
  for (const [name, refCad] of ref.cadComps) {
    const actCad = actual.cadComps.get(name)!
    expect(actCad.position.x, `${name}.cad_component.position.x`).toBeCloseTo(
      refCad.position.x,
      3,
    )
    expect(actCad.position.y, `${name}.cad_component.position.y`).toBeCloseTo(
      refCad.position.y,
      3,
    )
    expect(actCad.position.z, `${name}.cad_component.position.z`).toBeCloseTo(
      refCad.position.z,
      3,
    )
    expectAngleClose(
      actCad.rotation?.x ?? 0,
      refCad.rotation?.x ?? 0,
      `${name}.cad_component.rotation.x`,
    )
    expectAngleClose(
      actCad.rotation?.y ?? 0,
      refCad.rotation?.y ?? 0,
      `${name}.cad_component.rotation.y`,
    )
    expectAngleClose(
      actCad.rotation?.z ?? 0,
      refCad.rotation?.z ?? 0,
      `${name}.cad_component.rotation.z`,
    )
  }
}

const renderCircuit = async (node: React.ReactElement) => {
  const { circuit } = getTestFixture()
  circuit.add(node)
  await circuit.renderUntilSettled()
  return circuit.getCircuitJson()
}

test("group layer='bottom' mirrors mixed-side members about the group origin", async () => {
  const actual = await renderCircuit(
    <board width={40} height={30} schematicDisabled routingDisabled>
      <group
        name="control"
        pcbX={3}
        pcbY={-2}
        {...({ layer: "bottom" } as any)}
      >
        <chip name="U1" footprint="soic8" pcbX={0} pcbY={0} />
        <capacitor
          name="C1"
          capacitance="100nF"
          footprint="0603"
          pcbX={5}
          pcbY={2}
          pcbRotation={90}
        />
        <capacitor
          name="C2"
          capacitance="1nF"
          footprint="0603"
          layer="bottom"
          pcbX={-4}
          pcbY={-3}
          pcbRotation={180}
        />
      </group>
    </board>,
  )

  const ref = await renderCircuit(
    <board width={40} height={30} schematicDisabled routingDisabled>
      <group name="control" pcbX={3} pcbY={-2}>
        <chip name="U1" footprint="soic8" layer="bottom" pcbX={0} pcbY={0} />
        <capacitor
          name="C1"
          capacitance="100nF"
          footprint="0603"
          layer="bottom"
          pcbX={-5}
          pcbY={2}
          pcbRotation={-90}
        />
        <capacitor
          name="C2"
          capacitance="1nF"
          footprint="0603"
          layer="top"
          pcbX={4}
          pcbY={-3}
          pcbRotation={-180}
        />
      </group>
    </board>,
  )

  expectMatchesReference(actual, ref)
})

test("group layer='bottom' with group pcbRotation={30}", async () => {
  const actual = await renderCircuit(
    <board width={40} height={30} schematicDisabled routingDisabled>
      <group
        name="control"
        pcbX={3}
        pcbY={-2}
        pcbRotation={30}
        {...({ layer: "bottom" } as any)}
      >
        <chip name="U1" footprint="soic8" pcbX={0} pcbY={0} />
        <capacitor
          name="C1"
          capacitance="100nF"
          footprint="0603"
          pcbX={5}
          pcbY={2}
          pcbRotation={90}
        />
        <capacitor
          name="C2"
          capacitance="1nF"
          footprint="0603"
          layer="bottom"
          pcbX={-4}
          pcbY={-3}
          pcbRotation={180}
        />
      </group>
    </board>,
  )

  const ref = await renderCircuit(
    <board width={40} height={30} schematicDisabled routingDisabled>
      <group name="control" pcbX={3} pcbY={-2} pcbRotation={30}>
        <chip name="U1" footprint="soic8" layer="bottom" pcbX={0} pcbY={0} />
        <capacitor
          name="C1"
          capacitance="100nF"
          footprint="0603"
          layer="bottom"
          pcbX={-5}
          pcbY={2}
          pcbRotation={-90}
        />
        <capacitor
          name="C2"
          capacitance="1nF"
          footprint="0603"
          layer="top"
          pcbX={4}
          pcbY={-3}
          pcbRotation={-180}
        />
      </group>
    </board>,
  )

  expectMatchesReference(actual, ref)
})

test("group layer='bottom' with rotated pinrow4, 0402 at 45deg, and sot23 at 30deg", async () => {
  const actual = await renderCircuit(
    <board width={40} height={30} schematicDisabled routingDisabled>
      <group
        name="control"
        pcbX={2}
        pcbY={1}
        pcbRotation={15}
        {...({ layer: "bottom" } as any)}
      >
        <pinheader
          name="J1"
          pinCount={4}
          footprint="pinrow4"
          pcbX={-3}
          pcbY={0}
          pcbRotation={90}
        />
        <resistor
          name="R1"
          resistance="10k"
          footprint="0402"
          pcbX={4}
          pcbY={3}
          pcbRotation={45}
        />
        <chip name="U2" footprint="sot23" pcbX={2} pcbY={-4} pcbRotation={30} />
      </group>
    </board>,
  )

  const ref = await renderCircuit(
    <board width={40} height={30} schematicDisabled routingDisabled>
      <group name="control" pcbX={2} pcbY={1} pcbRotation={15}>
        <pinheader
          name="J1"
          pinCount={4}
          footprint="pinrow4"
          layer="bottom"
          pcbX={3}
          pcbY={0}
          pcbRotation={-90}
        />
        <resistor
          name="R1"
          resistance="10k"
          footprint="0402"
          layer="bottom"
          pcbX={-4}
          pcbY={3}
          pcbRotation={-45}
        />
        <chip
          name="U2"
          footprint="sot23"
          layer="bottom"
          pcbX={-2}
          pcbY={-4}
          pcbRotation={-30}
        />
      </group>
    </board>,
  )

  expectMatchesReference(actual, ref)
})

test("nested group layer='bottom' inside group layer='bottom' restores top side", async () => {
  const actual = await renderCircuit(
    <board width={40} height={30} schematicDisabled routingDisabled>
      <group name="outer" pcbX={3} pcbY={-2} {...({ layer: "bottom" } as any)}>
        <group
          name="inner"
          pcbX={4}
          pcbY={1}
          pcbRotation={20}
          {...({ layer: "bottom" } as any)}
        >
          <capacitor
            name="C1"
            capacitance="100nF"
            footprint="0603"
            pcbX={2}
            pcbY={3}
            pcbRotation={45}
          />
          <chip
            name="U1"
            footprint="sot23"
            layer="bottom"
            pcbX={-2}
            pcbY={-1}
          />
        </group>
      </group>
    </board>,
  )

  const ref = await renderCircuit(
    <board width={40} height={30} schematicDisabled routingDisabled>
      <group name="outer" pcbX={3} pcbY={-2}>
        <group name="inner" pcbX={-4} pcbY={1} pcbRotation={-20}>
          <capacitor
            name="C1"
            capacitance="100nF"
            footprint="0603"
            layer="top"
            pcbX={2}
            pcbY={3}
            pcbRotation={45}
          />
          <chip
            name="U1"
            footprint="sot23"
            layer="bottom"
            pcbX={-2}
            pcbY={-1}
          />
        </group>
      </group>
    </board>,
  )

  expectMatchesReference(actual, ref)
})
