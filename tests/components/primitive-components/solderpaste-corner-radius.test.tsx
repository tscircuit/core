import { beforeAll, expect, test } from "bun:test"
import { createComponentsFromCircuitJson } from "lib/utils/createComponentsFromCircuitJson"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

const { circuit } = getTestFixture()

beforeAll(async () => {
  circuit.add(
    <board width={14} height={9} routingDisabled schematicDisabled>
      <solderpaste
        shape="rect"
        width={2}
        height={1.4}
        cornerRadius="400um"
        pcbX={-4.5}
        pcbY={1.5}
      />
      <solderpaste
        shape="rect"
        width={2}
        height={1.4}
        cornerRadius={0.25}
        pcbRotation={30}
        pcbX={-1.5}
        pcbY={1.5}
      />
      <solderpaste
        shape="rect"
        width={2}
        height={1.4}
        cornerRadius={0}
        pcbX={1.5}
        pcbY={1.5}
      />
      <solderpaste shape="rect" width={2} height={1.4} pcbX={4.5} pcbY={1.5} />
      <smtpad
        shape="rect"
        width={2}
        height={1.4}
        rectBorderRadius={0.4}
        pcbX={-3}
        pcbY={-1.5}
        portHints={[]}
      />
      <smtpad
        shape="rotated_rect"
        width={2}
        height={1.4}
        cornerRadius={0.4}
        ccwRotation={30}
        solderPasteMargin={-0.1}
        pcbY={-1.5}
        portHints={[]}
      />
      <pcbnotetext
        text="Explicit: 0.4mm / rotated 0.25mm / zero / omitted"
        pcbY={3}
        fontSize={0.4}
      />
      <pcbnotetext
        text="Pad alias: scaled 0.28 / inset pad: 0.3 / imported bottom: 0.25"
        pcbY={-3}
        fontSize={0.35}
      />
    </board>,
  )

  const importedPaste = createComponentsFromCircuitJson(
    { componentName: "Stencil", componentRotation: "0deg" },
    [
      {
        type: "pcb_solder_paste",
        pcb_solder_paste_id: "imported_paste",
        shape: "rotated_rect",
        layer: "bottom",
        x: 3,
        y: -1.5,
        width: 2,
        height: 1.4,
        corner_radius: 0.25,
        ccw_rotation: 30,
      },
    ],
  )
  for (const paste of importedPaste) circuit.children[0]!.add(paste)
  await circuit.renderUntilSettled()

  await expect(circuit).toMatchPcbSnapshot(import.meta.path, {
    showSolderPaste: true,
  })
})

test.failing(
  "explicit, generated, and imported paste preserve rounded corners",
  () => {
    const apertures = circuit.db.pcb_solder_paste.list()
    expect(apertures.map((paste) => ({ ...paste }))).toMatchObject([
      { shape: "rect", corner_radius: 0.4 },
      { shape: "rotated_rect", corner_radius: 0.25 },
      { shape: "rect", corner_radius: 0 },
      { shape: "rect" },
      { shape: "rect", corner_radius: expect.closeTo(0.28, 8) },
      { shape: "rotated_rect", corner_radius: expect.closeTo(0.3, 8) },
      { shape: "rotated_rect", layer: "bottom", corner_radius: 0.25 },
    ])
    expect(apertures[3]).not.toHaveProperty("corner_radius")
  },
)
