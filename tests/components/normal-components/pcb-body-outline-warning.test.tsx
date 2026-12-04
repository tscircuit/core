import { expect, test } from "bun:test"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

// FUXINSEMI SMAJ datasheet p1, maximum body: 4.50 x 3.00 mm.
const body = [
  { x: -2.25, y: -1.5 },
  { x: 2.25, y: -1.5 },
  { x: 2.25, y: 1.5 },
  { x: -2.25, y: 1.5 },
]

test("native builds warn when a pad-only courtyard excludes the SMAJ body", async () => {
  const { circuit } = getTestFixture()
  circuit.add(
    <board width={18} height={10} routingDisabled>
      <diode
        name="D_BAD"
        pcbX={-4}
        layer="bottom"
        pcbBodyOutline={body}
        footprint={
          <footprint>
            <smtpad
              portHints={["1"]}
              pcbX={-2.16916}
              width={2.0463764}
              height={1.620012}
              shape="rect"
            />
            <smtpad
              portHints={["2"]}
              pcbX={2.16916}
              width={2.0463764}
              height={1.620012}
              shape="rect"
            />
            <courtyardrect width={6.4848} height={1.7202} />
            <silkscreenpath route={[...body, body[0]]} />
          </footprint>
        }
      />
      <diode
        name="D_FIXED"
        pcbX={4}
        layer="bottom"
        pcbBodyOutline={body}
        footprint={
          <footprint>
            <smtpad
              portHints={["1"]}
              pcbX={-2.16916}
              width={2.0463764}
              height={1.620012}
              shape="rect"
            />
            <smtpad
              portHints={["2"]}
              pcbX={2.16916}
              width={2.0463764}
              height={1.620012}
              shape="rect"
            />
            <courtyardrect width={6.4848} height={3.2} />
            <silkscreenpath route={[...body, body[0]]} />
          </footprint>
        }
      />
      <pcbnotetext
        pcbX={-4}
        pcbY={-2.5}
        text="1.72 mm courtyard: WARN"
        fontSize={0.4}
      />
      <pcbnotetext
        pcbX={4}
        pcbY={-2.5}
        text="3.20 mm courtyard: PASS"
        fontSize={0.4}
      />
      <pcbnotetext
        pcbY={3}
        text="NEMA8: narrow courtyard vs full SMAJ body"
        fontSize={0.5}
      />
    </board>,
  )
  await circuit.renderUntilSettled()
  const warnings = circuit.db.pcb_component_courtyard_size_warning.list()
  expect(warnings).toHaveLength(1)
  expect(warnings[0].message).toContain("D_BAD")
  expect(warnings[0].outside_area_mm2).toBeCloseTo(5.7591)
  expect(circuit).toMatchPcbSnapshot(import.meta.path, { showCourtyards: true })
})
