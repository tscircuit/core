import { expect, test } from "bun:test"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("coppertext inherits parent group pcbRotation", async () => {
  const { circuit } = getTestFixture()

  circuit.add(
    <board width="20mm" height="20mm">
      <group name="G1" pcbRotation={90}>
        <chip
          name="U1"
          footprint={
            <footprint>
              <smtpad
                shape="rect"
                width="0.5mm"
                height="0.7mm"
                pcbX={-0.6}
                pcbY={0}
                layer="top"
                portHints={["1"]}
              />
              <coppertext text="5V" fontSize={0.5} pcbY={1.2} />
              <silkscreentext text="5V" fontSize={0.5} pcbY={-1.2} />
            </footprint>
          }
        />
      </group>
    </board>,
  )

  await circuit.renderUntilSettled()

  const copperTexts = circuit.db.pcb_copper_text.list()
  const silkscreenTexts = circuit.db.pcb_silkscreen_text.list()

  expect(copperTexts).toHaveLength(1)
  expect(copperTexts[0]!.layer).toBe("top")
  expect(copperTexts[0]!.ccw_rotation).toBe(90)
  // copper text must track the silkscreen text rotation
  expect(copperTexts[0]!.ccw_rotation).toBe(silkscreenTexts[0]!.ccw_rotation)
})

test("coppertext flips to bottom layer and adjusts rotation inside a bottom-layer component", async () => {
  const { circuit } = getTestFixture()

  circuit.add(
    <board width="20mm" height="20mm">
      <chip
        name="U1"
        layer="bottom"
        pcbRotation={45}
        footprint={
          <footprint>
            <smtpad
              shape="rect"
              width="0.5mm"
              height="0.7mm"
              pcbX={-0.6}
              pcbY={0}
              layer="top"
              portHints={["1"]}
            />
            <coppertext text="BOT" fontSize={0.5} pcbY={1.2} />
            <silkscreentext text="BOT" fontSize={0.5} pcbY={-1.2} />
          </footprint>
        }
      />
    </board>,
  )

  await circuit.renderUntilSettled()

  const copperTexts = circuit.db.pcb_copper_text.list()
  const silkscreenTexts = circuit.db.pcb_silkscreen_text.list()

  expect(copperTexts).toHaveLength(1)
  expect(copperTexts[0]!.layer).toBe("bottom")
  expect(copperTexts[0]!.ccw_rotation).not.toBe(0)
  expect(copperTexts[0]!.ccw_rotation).toBe(silkscreenTexts[0]!.ccw_rotation)
})

test("coppertext layers prop emits one element per unique layer", async () => {
  const { circuit } = getTestFixture()

  circuit.add(
    <board width="20mm" height="20mm">
      <chip
        name="U1"
        footprint={
          <footprint>
            <smtpad
              shape="rect"
              width="0.5mm"
              height="0.7mm"
              pcbX={-0.6}
              pcbY={0}
              layer="top"
              portHints={["1"]}
            />
            <coppertext
              text="DUAL"
              fontSize={0.5}
              pcbY={1.2}
              layers={["top", "top", "bottom"]}
            />
          </footprint>
        }
      />
    </board>,
  )

  await circuit.renderUntilSettled()

  const copperTexts = circuit.db.pcb_copper_text.list()

  expect(copperTexts).toHaveLength(2)
  expect(copperTexts.map((t) => t.layer).sort()).toEqual(["bottom", "top"])
  for (const t of copperTexts) {
    expect(t.text).toBe("DUAL")
  }
})
