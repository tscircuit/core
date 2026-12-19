import { expect, test } from "bun:test"
import { loadCadComponentMesh } from "circuit-json-to-gltf"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("tilted STEP models turn with footprint pads on both layers", async () => {
  const { circuit, staticAssetsServerUrl } = getTestFixture({
    withStaticAssetsServer: true,
  })
  const url = `${staticAssetsServerUrl}/models/SMA_Amphenol_132289_EdgeMount.step`
  const offset = { x: 90, y: 0, z: 0 }
  for (const layer of ["top", "bottom"] as const) {
    for (const angle of [0, 90, 180, 270]) {
      circuit.add(
        <board width={30} height={30} routingDisabled>
          <resistor
            name="JSX"
            resistance={1000}
            footprint="0402"
            layer={layer}
            pcbRotation={angle}
            cadModel={<cadmodel modelUrl={url} rotationOffset={offset} />}
          />
          <resistor
            name="OBJECT"
            resistance={1000}
            footprint="0402"
            layer={layer}
            pcbRotation={angle}
            cadModel={{ stepUrl: url, rotationOffset: offset }}
          />
        </board>,
      )
    }
  }
  circuit.render()
  const references = new Map<
    string,
    {
      positions: ArrayLike<number>
      x: number
      y: number
      dx: number
      dy: number
    }
  >()
  for (const pcb of circuit.db.pcb_component.list()) {
    const cad = circuit.db.cad_component.getWhere({
      pcb_component_id: pcb.pcb_component_id,
    })!
    const pads = circuit.db.pcb_smtpad.list({
      pcb_component_id: pcb.pcb_component_id,
    })
    const p1 = pads.find((pad) => pad.port_hints?.includes("1"))!
    const p2 = pads.find((pad) => pad.port_hints?.includes("2"))!
    if (p1.shape === "polygon" || p2.shape === "polygon")
      throw new Error("Expected positioned pads")
    const dx = p2.x - p1.x
    const dy = p2.y - p1.y
    const mesh = await loadCadComponentMesh(cad, { pcbComponent: pcb })
    const key = `${pcb.layer}:${cad.model_step_url}`
    const reference = references.get(key)
    if (!reference) {
      // Compare the starting pose with the same STEP mesh before the authored
      // X offset and layer flip. Coordinates are board-world millimetres;
      // subtract the CAD origin to compare directions without translation.
      const unrotated = await loadCadComponentMesh(
        { ...cad, rotation: { x: 0, y: 0, z: 0 } },
        { pcbComponent: pcb },
      )
      expect(mesh.positions.length).toBe(unrotated.positions.length)
      let startingPoseError = 0
      for (let i = 0; i < mesh.positions.length; i += 3) {
        const x = unrotated.positions[i]! - cad.position.x
        const y = unrotated.positions[i + 1]! - cad.position.y
        const z = unrotated.positions[i + 2]! - cad.position.z
        let expectedX = x
        let expectedZ = y
        if (pcb.layer === "bottom") {
          expectedX = -x
          expectedZ = -y
        }
        startingPoseError = Math.max(
          startingPoseError,
          Math.abs(mesh.positions[i]! - cad.position.x - expectedX),
          Math.abs(mesh.positions[i + 1]! - cad.position.y + z),
          Math.abs(mesh.positions[i + 2]! - cad.position.z - expectedZ),
        )
      }
      expect(startingPoseError).toBeLessThan(1e-5)
      references.set(key, {
        positions: mesh.positions,
        x: pcb.center.x,
        y: pcb.center.y,
        dx,
        dy,
      })
      continue
    }
    const lengthSquared = reference.dx ** 2 + reference.dy ** 2
    const cos = (dx * reference.dx + dy * reference.dy) / lengthSquared
    const sin = (dy * reference.dx - dx * reference.dy) / lengthSquared
    expect(mesh.positions.length).toBe(reference.positions.length)
    let maxError = 0
    for (let i = 0; i < mesh.positions.length; i += 3) {
      const x = reference.positions[i]! - reference.x
      const y = reference.positions[i + 1]! - reference.y
      maxError = Math.max(
        maxError,
        Math.abs(mesh.positions[i]! - pcb.center.x - (cos * x - sin * y)),
        Math.abs(mesh.positions[i + 1]! - pcb.center.y - (sin * x + cos * y)),
        Math.abs(mesh.positions[i + 2]! - reference.positions[i + 2]!),
      )
    }
    expect(maxError).toBeLessThan(1e-5)
  }
}, 60_000)
