import { cju } from "@tscircuit/circuit-json-util"
import type { AnyCircuitElement } from "circuit-json"
import { convertCircuitJsonToGltf } from "circuit-json-to-gltf"
import { renderGLTFToPNGFromGLB } from "poppygl"

/** SVG point coordinates are pixels: +X right, +Y down; line spacing is 25 px. */
const renderTextLines = ({
  lines,
  x,
  y,
}: { lines: string[]; x: number; y: number }) =>
  lines
    .map(
      (line, lineNumber) =>
        `<text x="${x}" y="${y + lineNumber * 25}">${Bun.escapeHTML(String(line))}</text>`,
    )
    .join("\n")

/** One snapshot with actual fabrication output and native reference, both faces together.
 * Geometry points use right-handed board mm: +X right, +Y up, +Z above.
 * Cameras are glTF scene points: -X circuit-right, +Y above, +Z circuit-up.
 * Each face uses identical cameras for actual/reference. The bottom is a close-up.
 * Only preview CAD XY comes from the CSV. Model bytes/origin, rotation and holes
 * remain native; this checks the software frame, not a measured factory datum.
 */
export async function createRp2040OriginFabricationSnapshot({
  circuitJson,
  csv,
  modelGlb,
  partSource,
  testSource,
}: {
  circuitJson: AnyCircuitElement[]
  csv: string
  modelGlb: ArrayBuffer
  partSource: string
  testSource: string
}): Promise<string> {
  const modelGlbBuffer = Buffer.from(modelGlb)
  const csvRow = csv.split(/\r?\n/).find((row) => row.startsWith("RV1,"))
  if (!csvRow) throw new Error("Fabrication CSV is missing RV1")
  const cells = csvRow.split(",")
  const observedX = Number(cells[1].replace(/mm$/, ""))
  const observedY = Number(cells[2].replace(/mm$/, ""))
  const db = cju(circuitJson)
  const sourceComponent = db.source_component.getWhere({ name: "RV1" })!
  const pcbComponent = db.pcb_component.getWhere({
    source_component_id: sourceComponent.source_component_id,
  })!
  const cadComponent = db.cad_component.getWhere({
    pcb_component_id: pcbComponent.pcb_component_id,
  })!
  const pin1Hole = db.pcb_plated_hole
    .list({ pcb_component_id: pcbComponent.pcb_component_id })
    .find((hole) => hole.port_hints?.includes("pin1"))!
  const base = circuitJson.filter(
    (e) =>
      e.type === "pcb_board" ||
      e === sourceComponent ||
      e === pcbComponent ||
      e === cadComponent ||
      ("pcb_component_id" in e &&
        e.pcb_component_id === pcbComponent.pcb_component_id &&
        e.type.startsWith("pcb_")),
  )
  for (const layer of ["top", "bottom"] as const) {
    base.push({
      type: "pcb_silkscreen_text",
      pcb_silkscreen_text_id: `proof_pin1_${layer}`,
      pcb_component_id: pcbComponent.pcb_component_id,
      anchor_alignment: "center",
      anchor_position: { x: pin1Hole.x - 2, y: pin1Hole.y - 1.3 },
      font: "tscircuit2024",
      font_size: 0.65,
      layer,
      text: "PIN 1 HOLE",
      ccw_rotation: 0,
    })
    base.push({
      type: "pcb_silkscreen_path",
      pcb_silkscreen_path_id: `proof_pin1_line_${layer}`,
      pcb_component_id: pcbComponent.pcb_component_id,
      layer,
      stroke_width: 0.12,
      route: [
        { x: pin1Hole.x - 1.6, y: pin1Hole.y - 1 },
        { x: pin1Hole.x, y: pin1Hole.y },
      ],
    })
  }
  const width = 2100
  const pane = 1050
  const imageHeight = 680
  const spacing = 760
  const testStart = testSource.indexOf("  circuit.add(")
  const testEnd = testSource.indexOf(
    "  await circuit.renderUntilSettled()",
    testStart,
  )
  const pin1Source = partSource.match(/<platedhole[\s\S]*?\/>/)![0]
  const sourceLines = [
    "Actual TSX executed by this test",
    ...testSource.slice(testStart, testEnd).trimEnd().split("\n"),
    "",
    "Original published RK09D1130C2P footprint (pin 1)",
    ...pin1Source.split("\n").map((line) => line.trim()),
  ]
  const jsonLines = [
    "Selected emitted Circuit JSON + actual fabrication CSV",
    `footprint_origin: ${JSON.stringify(pcbComponent.footprint_origin!)}`,
    `center (pad bounding box): ${JSON.stringify(pcbComponent.center)}`,
    `native CAD position: ${JSON.stringify(cadComponent.position)}`,
    `pin 1 hole: ${JSON.stringify({ x: pin1Hole.x, y: pin1Hole.y })}`,
    "",
    `Actual fabrication CSV: ${csvRow}`,
    "Expected placement: RV1,65.510,28.300,top,0",
    "",
    "Only the preview model XY is replaced by the row XY.",
    "Board, holes, model bytes, angle and model origin stay fixed.",
  ]
  const header = 180 + Math.max(sourceLines.length, jsonLines.length) * 25
  const height = header + spacing * 2 + 70
  const panels = [
    `<rect width="${width}" height="${height}" fill="white"/>`,
    '<text x="30" y="42" font-size="32" font-weight="bold">RP2040 RV1: fabrication placement versus the native footprint origin</text>',
    `<text x="30" y="83" font-size="23">Actual CSV displaces RV1 by ${Math.hypot(observedX - pcbComponent.footprint_origin!.x, observedY - pcbComponent.footprint_origin!.y).toFixed(3)} mm from its native origin. Pin 1 must land in the labeled hole (Y = 25.200 mm).</text>`,
    `<g font-size="20" font-family="monospace">${renderTextLines({ lines: sourceLines, x: 30, y: 130 })}${renderTextLines({ lines: jsonLines, x: pane + 30, y: 130 })}</g>`,
  ]
  const cameraTarget = [
    -pcbComponent.footprint_origin!.x,
    0,
    pcbComponent.footprint_origin!.y,
  ]
  const views: {
    name: string
    cam: [number, number, number]
    target: [number, number, number]
  }[] = [
    {
      name: "TOP — complete original potentiometer",
      cam: [18, 60, -32],
      target: [0, 8, 2],
    },
    {
      name: "BOTTOM — close view of terminals and holes",
      cam: [0, -21, -12],
      target: [0, 0, 0],
    },
  ]
  for (const [column, assemblyPose] of [
    {
      label: `ACTUAL CSV — Y = ${observedY.toFixed(3)} mm`,
      x: observedX,
      y: observedY,
    },
    {
      label: `NATIVE REFERENCE — Y = ${pcbComponent.footprint_origin!.y.toFixed(3)} mm`,
      x: pcbComponent.footprint_origin!.x,
      y: pcbComponent.footprint_origin!.y,
    },
  ].entries()) {
    const scene = structuredClone(base)
    const cad = scene.find((e) => e.type === "cad_component")!
    cad.position = { ...cad.position, x: assemblyPose.x, y: assemblyPose.y }
    cad.model_glb_url = `data:model/gltf-binary;base64,${modelGlbBuffer.toString("base64")}`
    const glb = await convertCircuitJsonToGltf(scene, {
      format: "glb",
      boardTextureResolution: 2048,
      includeModels: true,
      showBoundingBoxes: false,
    })
    if (!(glb instanceof ArrayBuffer))
      throw new Error("Expected a GLB ArrayBuffer for the fabrication snapshot")
    for (const [row, view] of views.entries()) {
      const png = await renderGLTFToPNGFromGLB(glb, {
        width: pane,
        height: imageHeight,
        camPos: view.cam.map(
          (distance, axis) => cameraTarget[axis]! + distance,
        ) as [number, number, number],
        lookAt: view.target.map(
          (distance, axis) => cameraTarget[axis]! + distance,
        ) as [number, number, number],
        up: "z+",
        fov: 35,
        grid: false,
        backgroundColor: "#edf0f3",
      })
      const x = column * pane
      const y = header + row * spacing
      panels.push(
        `<text x="${x + 25}" y="${y}" font-size="25" font-weight="bold">${assemblyPose.label}</text>`,
        `<text x="${x + 25}" y="${y + 32}" font-size="22">${view.name}</text>`,
        `<image x="${x}" y="${y + 50}" width="${pane}" height="${imageHeight}" href="data:image/png;base64,${Buffer.from(png).toString("base64")}"/>`,
      )
    }
  }
  panels.push(
    `<text x="30" y="${height - 25}" font-size="21">Software-frame proof using the unchanged public GLB; this is not a live factory preview or a measurement of a vendor placement datum.</text>`,
  )
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}"><g font-family="sans-serif" font-size="22" fill="#20324a">${panels.join("\n")}</g></svg>`
  return svg
}
