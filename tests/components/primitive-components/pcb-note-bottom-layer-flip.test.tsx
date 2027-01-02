import { expect, test } from "bun:test"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("PcbNote primitives flip layer inside bottom-layer footprints", async () => {
  const { circuit } = getTestFixture()

  circuit.add(
    <board width={20} height={12} routingDisabled schematicDisabled>
      <chip
        name="U_BOT"
        layer="bottom"
        pcbX={-4}
        pcbY={0}
        footprint={
          <footprint>
            <pcbnoterect width={2} height={1} />
            <pcbnoterect width={1} height={1} layer="bottom" />
            <pcbnotetext text="BOT_DEFAULT" />
            <pcbnotetext text="BOT_EXPLICIT" layer="bottom" />
            <pcbnoteline x1={-1} y1={0} x2={1} y2={0} />
            <pcbnoteline x1={-1} y1={1} x2={1} y2={1} layer="bottom" />
            <pcbnotepath
              route={[
                { x: -1, y: 0 },
                { x: 1, y: 0 },
              ]}
            />
            <pcbnotepath
              route={[
                { x: -1, y: -1 },
                { x: 1, y: -1 },
              ]}
              layer="bottom"
            />
            <pcbnotedimension
              from={{ x: -1, y: 0 }}
              to={{ x: 1, y: 0 }}
              offset={0.5}
              text="DIM_BOT_DEFAULT"
            />
            <pcbnotedimension
              from={{ x: -1, y: 0 }}
              to={{ x: 1, y: 0 }}
              offset={1}
              text="DIM_BOT_EXPLICIT"
              layer="bottom"
            />
          </footprint>
        }
      />
      <chip
        name="U_TOP"
        layer="top"
        pcbX={4}
        pcbY={0}
        footprint={
          <footprint>
            <pcbnoterect width={2} height={1} />
            <pcbnoterect width={1} height={1} layer="bottom" />
            <pcbnotetext text="TOP_DEFAULT" />
            <pcbnotetext text="TOP_EXPLICIT" layer="bottom" />
            <pcbnoteline x1={-1} y1={0} x2={1} y2={0} />
            <pcbnoteline x1={-1} y1={1} x2={1} y2={1} layer="bottom" />
            <pcbnotepath
              route={[
                { x: -1, y: 0 },
                { x: 1, y: 0 },
              ]}
            />
            <pcbnotepath
              route={[
                { x: -1, y: -1 },
                { x: 1, y: -1 },
              ]}
              layer="bottom"
            />
            <pcbnotedimension
              from={{ x: -1, y: 0 }}
              to={{ x: 1, y: 0 }}
              offset={0.5}
              text="DIM_TOP_DEFAULT"
            />
            <pcbnotedimension
              from={{ x: -1, y: 0 }}
              to={{ x: 1, y: 0 }}
              offset={1}
              text="DIM_TOP_EXPLICIT"
              layer="bottom"
            />
          </footprint>
        }
      />
    </board>,
  )

  await circuit.renderUntilSettled()

  const uBotId = circuit.selectOne(".U_BOT")!.pcb_component_id!
  const uTopId = circuit.selectOne(".U_TOP")!.pcb_component_id!

  // Bottom-layer footprint: default (authored "top") flips to "bottom"; explicit "bottom" flips to "top"
  const botRects = circuit.db.pcb_note_rect
    .list({ pcb_component_id: uBotId })
    .sort((a, b) => b.width - a.width)
  expect(botRects.map((r) => r.layer)).toEqual(["bottom", "top"])

  const botTexts = circuit.db.pcb_note_text.list({ pcb_component_id: uBotId })
  expect(botTexts.find((t) => t.text === "BOT_DEFAULT")?.layer).toBe("bottom")
  expect(botTexts.find((t) => t.text === "BOT_EXPLICIT")?.layer).toBe("top")

  const botLines = circuit.db.pcb_note_line
    .list({ pcb_component_id: uBotId })
    .sort((a, b) => a.y1 - b.y1)
  expect(botLines.map((l) => l.layer)).toEqual(["bottom", "top"])

  const botPaths = circuit.db.pcb_note_path
    .list({ pcb_component_id: uBotId })
    .sort((a, b) => b.route[0]!.y - a.route[0]!.y)
  expect(botPaths.map((p) => p.layer)).toEqual(["bottom", "top"])

  const botDims = circuit.db.pcb_note_dimension.list({
    pcb_component_id: uBotId,
  })
  expect(botDims.find((d) => d.text === "DIM_BOT_DEFAULT")?.layer).toBe(
    "bottom",
  )
  expect(botDims.find((d) => d.text === "DIM_BOT_EXPLICIT")?.layer).toBe("top")

  // Top-layer footprint: default stays "top"; explicit "bottom" stays "bottom"
  const topRects = circuit.db.pcb_note_rect
    .list({ pcb_component_id: uTopId })
    .sort((a, b) => b.width - a.width)
  expect(topRects.map((r) => r.layer)).toEqual(["top", "bottom"])

  const topTexts = circuit.db.pcb_note_text.list({ pcb_component_id: uTopId })
  expect(topTexts.find((t) => t.text === "TOP_DEFAULT")?.layer).toBe("top")
  expect(topTexts.find((t) => t.text === "TOP_EXPLICIT")?.layer).toBe("bottom")

  const topLines = circuit.db.pcb_note_line
    .list({ pcb_component_id: uTopId })
    .sort((a, b) => a.y1 - b.y1)
  expect(topLines.map((l) => l.layer)).toEqual(["top", "bottom"])

  const topPaths = circuit.db.pcb_note_path
    .list({ pcb_component_id: uTopId })
    .sort((a, b) => b.route[0]!.y - a.route[0]!.y)
  expect(topPaths.map((p) => p.layer)).toEqual(["top", "bottom"])

  const topDims = circuit.db.pcb_note_dimension.list({
    pcb_component_id: uTopId,
  })
  expect(topDims.find((d) => d.text === "DIM_TOP_DEFAULT")?.layer).toBe("top")
  expect(topDims.find((d) => d.text === "DIM_TOP_EXPLICIT")?.layer).toBe(
    "bottom",
  )
})
