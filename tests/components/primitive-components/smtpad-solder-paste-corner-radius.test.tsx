import { beforeAll, expect, test } from "bun:test"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

const { circuit } = getTestFixture()

beforeAll(async () => {
  circuit.add(
    <board width={18} height={8} routingDisabled schematicDisabled>
      <smtpad
        shape="rect"
        width={2}
        height={1.4}
        cornerRadius={0.4}
        pcbX={-6}
        portHints={[]}
      />
      <smtpad
        shape="rotated_rect"
        width={2}
        height={1.4}
        cornerRadius={0.4}
        ccwRotation={30}
        pcbX={-3}
        portHints={[]}
      />
      <smtpad
        shape="rect"
        width={2}
        height={1.4}
        rectBorderRadius={0.3}
        pcbX={0}
        portHints={[]}
      />
      <smtpad
        shape="rect"
        width={2}
        height={1.4}
        cornerRadius={0.4}
        solderPasteMargin={-0.1}
        pcbX={3}
        portHints={[]}
      />
      <smtpad
        shape="rect"
        width={2}
        height={1.4}
        cornerRadius={0}
        pcbX={6}
        portHints={[]}
      />
      <pcbnotetext
        text="Paste: scaled / rotated / radius alias / inset / zero"
        pcbY={-2.5}
        fontSize={0.45}
      />
    </board>,
  )
  await circuit.renderUntilSettled()
  await expect(circuit).toMatchPcbSnapshot(import.meta.path, {
    showSolderPaste: true,
  })
})

test.failing(
  "generated paste scales rounded pad corners and applies the paste margin",
  () => {
    const apertures = circuit.db.pcb_solder_paste.list()
    expect(apertures.map((paste) => paste.shape)).toEqual([
      "rect",
      "rotated_rect",
      "rect",
      "rect",
      "rect",
    ])
    const radii = apertures.map((paste) => Reflect.get(paste, "corner_radius"))
    expect(radii[0]).toBeCloseTo(0.28, 8)
    expect(radii[1]).toBeCloseTo(0.28, 8)
    expect(radii[2]).toBeCloseTo(0.21, 8)
    expect(radii[3]).toBeCloseTo(0.3, 8)
    expect(radii[4]).toBe(0)
  },
)
