import { expect, test } from "bun:test"
import type { PcbSmtPadRect } from "circuit-json"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

// Regression test for #4101: yDist edgeToEdge in Y-up PCB coordinates must
// subtract both the top pad bottom half-height and bottom pad top half-height.
test("footprint layout yDist edgeToEdge", () => {
  const { circuit } = getTestFixture()

  circuit.add(
    <board width="20mm" height="20mm">
      <chip
        name="U1"
        footprint={
          <footprint>
            <smtpad
              shape="rect"
              width="2mm"
              height="2mm"
              portHints={["pin1"]}
            />
            <smtpad
              shape="rect"
              width="2mm"
              height="4mm"
              portHints={["pin2"]}
            />
            <constraint pcb edgeToEdge yDist="1mm" top=".pin1" bottom=".pin2" />
            <constraint sameX for={[".pin1", ".pin2"]} />
          </footprint>
        }
      />
    </board>,
  )

  circuit.render()

  const pads = circuit.db.pcb_smtpad.list() as PcbSmtPadRect[]
  const topPad = pads.find((pad) => pad.port_hints?.includes("pin1"))
  const bottomPad = pads.find((pad) => pad.port_hints?.includes("pin2"))

  expect(topPad).toBeDefined()
  expect(bottomPad).toBeDefined()

  const topPadBottomEdge = topPad!.y - topPad!.height / 2
  const bottomPadTopEdge = bottomPad!.y + bottomPad!.height / 2

  expect(topPad!.y - bottomPad!.y).toBeCloseTo(4, 5)
  expect(topPadBottomEdge - bottomPadTopEdge).toBeCloseTo(1, 5)
})
