import { cju } from "@tscircuit/circuit-json-util"
import type { AnyCircuitElement } from "circuit-json"
import { convertCircuitJsonToGltf } from "circuit-json-to-gltf"
import { renderGLTFToPNGFromGLB } from "poppygl"

const getSourceSection = ({
  source,
  start,
  end,
}: {
  source: string
  start: string
  end: string
}) => {
  const startOffset = source.indexOf(start)
  const endOffset = source.indexOf(end, startOffset)
  if (startOffset < 0 || endOffset < 0) {
    throw new Error("The fabrication snapshot's TSX source section is missing")
  }
  return source.slice(startOffset, endOffset).trimEnd()
}

/** Place text points in SVG pixels: +X right, +Y down; line height is in px. */
const renderTextLines = ({
  lines,
  x,
  y,
  lineHeight,
}: {
  lines: string[]
  x: number
  y: number
  lineHeight: number
}) =>
  lines
    .map(
      (line, lineNumber) =>
        `<text x="${x}" y="${y + lineNumber * lineHeight}" xml:space="preserve">${Bun.escapeHTML(line)}</text>`,
    )
    .join("\n")

/**
 * One evidence sheet for the diode fabrication repro, including both layers.
 * Circuit JSON points are right-handed board mm: +X right, +Y up, +Z above.
 * Camera points use the glTF scene frame: -X circuit-right, +Y above the board,
 * +Z circuit-up. Both views share one GLB and use equal camera distances.
 * The controlled assembly preview replaces only CAD Z rotation with CSV rotation;
 * native CAD positions and the bottom-layer flip remain unchanged. At 0/180
 * degrees clockwise and counterclockwise supplier conventions agree.
 */
export async function createBottomDiodeFabricationSnapshot({
  circuitJson,
  csv,
  testSource,
}: {
  circuitJson: AnyCircuitElement[]
  csv: string
  testSource: string
}): Promise<string> {
  const db = cju(circuitJson)
  const diodes = ["D_TOP", "D_VM_TVS"].map((name) => {
    const sourceComponent = db.source_component.getWhere({ name })!
    const pcbComponent = db.pcb_component.getWhere({
      source_component_id: sourceComponent.source_component_id,
    })!
    const cadComponent = db.cad_component.getWhere({
      pcb_component_id: pcbComponent.pcb_component_id,
    })!
    const csvRow = csv.split("\r\n").find((row) => row.startsWith(`${name},`))!
    const pads = db.pcb_smtpad
      .list({ pcb_component_id: pcbComponent.pcb_component_id })
      .filter((pad) => pad.shape === "rect")
      .toSorted((leftPad, rightPad) => leftPad.x - rightPad.x)
    return {
      name,
      pads,
      pcbComponent,
      cadComponent,
      csvRow,
      csvRotation: Number(csvRow.split(",").at(-1)),
    }
  })
  const tsxLines = [
    getSourceSection({
      source: testSource,
      start: "const diodeProps =",
      end: "\ntest(",
    }),
    getSourceSection({
      source: testSource,
      start: "  circuit.add(",
      end: "  await circuit.renderUntilSettled()",
    }),
  ]
    .join("\n\n")
    .split("\n")
  const jsonLines = diodes.flatMap(
    ({ name, pcbComponent, cadComponent, csvRow, pads }) => [
      `// ${name}: selected emitted Circuit JSON fields`,
      "{",
      '  "pcb_component": {',
      `    "layer": ${JSON.stringify(pcbComponent.layer)},`,
      `    "center": ${JSON.stringify(pcbComponent.center)},`,
      `    "rotation": ${pcbComponent.rotation},`,
      `    "pin1_location": ${JSON.stringify(pcbComponent.pin1_location)},`,
      `    "supplier_pin1_location_map": ${JSON.stringify(pcbComponent.supplier_pin1_location_map)}`,
      "  },",
      '  "pcb_smtpads": [',
      ...pads
        .map((pad) => JSON.stringify({ port_hints: pad.port_hints, x: pad.x }))
        .join(",\n")
        .split("\n")
        .map((line) => `    ${line}`),
      "  ],",
      '  "cad_component": {',
      `    "position": ${JSON.stringify(cadComponent.position)},`,
      `    "rotation": ${JSON.stringify(cadComponent.rotation)}`,
      "  }",
      "}",
      "",
      `CSV: ${csvRow}`,
      "Expected CSV rotation: 180 degrees",
      "",
    ],
  )
  jsonLines.push(
    "// Exact fabrication call from this test",
    ...getSourceSection({
      source: testSource,
      start: "  const csv = convertCircuitJsonToPickAndPlaceCsv(",
      end: "  expect(",
    }).split("\n"),
  )
  const assemblyPreview = structuredClone(circuitJson)
  const previewDb = cju(assemblyPreview)
  for (const diode of diodes) {
    previewDb.cad_component.update(diode.cadComponent.cad_component_id, {
      rotation: { ...diode.cadComponent.rotation!, z: diode.csvRotation },
    })
  }
  const glb = await convertCircuitJsonToGltf(assemblyPreview, {
    format: "glb",
    boardTextureResolution: 2048,
    includeModels: true,
    showBoundingBoxes: false,
  })
  if (!(glb instanceof ArrayBuffer)) {
    throw new Error("Expected a GLB ArrayBuffer for the fabrication snapshot")
  }
  const width = 2200
  const paneWidth = width / 2
  const lineHeight = 25
  const codeTop = 190
  const viewsTop =
    codeTop + Math.max(tsxLines.length, jsonLines.length) * lineHeight + 40
  const imageHeight = 600
  const height = viewsTop + imageHeight + 220
  const panels = [
    `<rect width="${width}" height="${height}" fill="#ffffff"/>`,
    '<text x="35" y="42" font-size="30" font-weight="bold">Diode fabrication: TSX → Circuit JSON → JLCPCB CSV → assembly</text>',
    '<text x="35" y="80" font-size="23">Expected on BOTH layers: white cathode stripe reaches pin 1 / VM. Pin 2 is GND.</text>',
    '<text x="35" y="114" font-size="21">Authored and supplier zero: pin 1 at −X (topside_left). Both placements are authored at 180°.</text>',
    `<rect x="20" y="135" width="${paneWidth - 30}" height="${viewsTop - 150}" rx="10" fill="#f3f6fa"/>`,
    `<rect x="${paneWidth + 10}" y="135" width="${paneWidth - 30}" height="${viewsTop - 150}" rx="10" fill="#f3f6fa"/>`,
    '<text x="35" y="164" font-weight="bold">1. Actual TSX from this test</text>',
    `<text x="${paneWidth + 25}" y="164" font-weight="bold">2. Actual emitted metadata and fabrication rows</text>`,
    `<g font-family="monospace" font-size="20">${renderTextLines({ lines: tsxLines, x: 35, y: codeTop, lineHeight })}</g>`,
    `<g font-family="monospace" font-size="20">${renderTextLines({ lines: jsonLines, x: paneWidth + 25, y: codeTop, lineHeight })}</g>`,
  ]
  const views: {
    label: string
    camPos: [number, number, number]
    lookAt: [number, number, number]
  }[] = [
    {
      label: "3. TOP control — view from above",
      camPos: [8, 19, -6],
      lookAt: [8, 0.8, -0.5],
    },
    {
      label: "4. BOTTOM repro — view from below",
      camPos: [-8, -19, -6],
      lookAt: [-8, -0.8, -0.5],
    },
  ]
  for (const [column, view] of views.entries()) {
    const diode = diodes[column]!
    const left = column * paneWidth
    const png = await renderGLTFToPNGFromGLB(glb, {
      width: paneWidth,
      height: imageHeight,
      camPos: view.camPos,
      lookAt: view.lookAt,
      up: "z-",
      fov: 30,
      grid: false,
      backgroundColor: "#f2f3f5",
    })
    panels.push(
      `<text x="${left + 35}" y="${viewsTop + 5}" font-size="25" font-weight="bold">${view.label}</text>`,
      `<text x="${left + 35}" y="${viewsTop + 40}">${diode.name}: authored 180°; exported ${diode.csvRotation}°; expected 180°</text>`,
      `<image x="${left}" y="${viewsTop + 60}" width="${paneWidth}" height="${imageHeight}" href="data:image/png;base64,${Buffer.from(png).toString("base64")}"/>`,
      `<text x="${left + 35}" y="${viewsTop + imageHeight + 95}">Compare white stripe with the visible VM / GND pad labels.</text>`,
    )
  }
  panels.push(
    `<text x="35" y="${height - 65}" font-size="21">3D uses CSV Z rotation with Core’s native layer flip; the JSON above shows the original Core CAD rotation.</text>`,
    `<text x="35" y="${height - 30}" font-size="21">Original synthetic CAD and controlled supplier zero; no vendor model, account, or external request. At 0°/180° both angle directions agree.</text>`,
  )
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
    <g font-family="sans-serif" font-size="22" fill="#24334a">${panels.join("\n")}</g>
  </svg>`
}
