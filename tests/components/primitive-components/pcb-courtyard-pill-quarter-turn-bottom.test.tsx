import { expect, test } from "bun:test"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("pcb_courtyard_pill handles 0, 90, 180, and 270 rotations on bottom layer", () => {
  const { circuit } = getTestFixture()

  circuit.add(
    <board width="44mm" height="18mm">
      <pcbnotetext
        pcbX={0}
        pcbY={7}
        fontSize={0.9}
        text="Bottom CourtyardPill 0 / 90 / 180 / 270"
      />

      <chip
        name="UB0"
        pcbX={-15}
        pcbY={0}
        pcbRotation={0}
        layer="bottom"
        footprint={
          <footprint>
            <smtpad
              shape="rect"
              width={0.8}
              height={0.8}
              pcbX={-0.5}
              pcbY={0.5}
              portHints={["pin1"]}
            />
            <smtpad
              shape="rect"
              width={0.8}
              height={0.8}
              pcbX={2.5}
              pcbY={0.5}
              portHints={["pin2"]}
            />
            <courtyardpill
              pcbX={1}
              pcbY={0.5}
              width={6}
              height={2}
              radius={1}
            />
          </footprint>
        }
      />
      <pcbnotetext pcbX={-15} pcbY={-5.5} fontSize={0.7} text="UB0 bot 0deg" />

      <chip
        name="UB90"
        pcbX={-5}
        pcbY={0}
        pcbRotation={90}
        layer="bottom"
        footprint={
          <footprint>
            <smtpad
              shape="rect"
              width={0.8}
              height={0.8}
              pcbX={-0.5}
              pcbY={0.5}
              portHints={["pin1"]}
            />
            <smtpad
              shape="rect"
              width={0.8}
              height={0.8}
              pcbX={2.5}
              pcbY={0.5}
              portHints={["pin2"]}
            />
            <courtyardpill
              pcbX={1}
              pcbY={0.5}
              width={6}
              height={2}
              radius={1}
            />
          </footprint>
        }
      />
      <pcbnotetext pcbX={-5} pcbY={-5.5} fontSize={0.7} text="UB90 bot 90deg" />

      <chip
        name="UB180"
        pcbX={5}
        pcbY={0}
        pcbRotation={180}
        layer="bottom"
        footprint={
          <footprint>
            <smtpad
              shape="rect"
              width={0.8}
              height={0.8}
              pcbX={-0.5}
              pcbY={0.5}
              portHints={["pin1"]}
            />
            <smtpad
              shape="rect"
              width={0.8}
              height={0.8}
              pcbX={2.5}
              pcbY={0.5}
              portHints={["pin2"]}
            />
            <courtyardpill
              pcbX={1}
              pcbY={0.5}
              width={6}
              height={2}
              radius={1}
            />
          </footprint>
        }
      />
      <pcbnotetext
        pcbX={5}
        pcbY={-5.5}
        fontSize={0.7}
        text="UB180 bot 180deg"
      />

      <chip
        name="UB270"
        pcbX={15}
        pcbY={0}
        pcbRotation={270}
        layer="bottom"
        footprint={
          <footprint>
            <smtpad
              shape="rect"
              width={0.8}
              height={0.8}
              pcbX={-0.5}
              pcbY={0.5}
              portHints={["pin1"]}
            />
            <smtpad
              shape="rect"
              width={0.8}
              height={0.8}
              pcbX={2.5}
              pcbY={0.5}
              portHints={["pin2"]}
            />
            <courtyardpill
              pcbX={1}
              pcbY={0.5}
              width={6}
              height={2}
              radius={1}
            />
          </footprint>
        }
      />
      <pcbnotetext
        pcbX={15}
        pcbY={-5.5}
        fontSize={0.7}
        text="UB270 bot 270deg"
      />
    </board>,
  )

  circuit.render()

  const pills = circuit.db.pcb_courtyard_pill.list()
  expect(pills).toHaveLength(4)
  expect(circuit.db.pcb_courtyard_outline.list()).toHaveLength(0)

  expect(pills[0]!.center.x).toBeCloseTo(-16, 6)
  expect(pills[0]!.center.y).toBeCloseTo(0.5, 6)
  expect(pills[0]).toMatchObject({
    width: 6,
    height: 2,
    radius: 1,
    layer: "bottom",
  })

  expect(pills[1]!.center.x).toBeCloseTo(-5.5, 6)
  expect(pills[1]!.center.y).toBeCloseTo(-1, 6)
  expect(pills[1]).toMatchObject({
    width: 2,
    height: 6,
    radius: 1,
    layer: "bottom",
  })

  expect(pills[2]!.center.x).toBeCloseTo(6, 6)
  expect(pills[2]!.center.y).toBeCloseTo(-0.5, 6)
  expect(pills[2]).toMatchObject({
    width: 6,
    height: 2,
    radius: 1,
    layer: "bottom",
  })

  expect(pills[3]!.center.x).toBeCloseTo(15.5, 6)
  expect(pills[3]!.center.y).toBeCloseTo(1, 6)
  expect(pills[3]).toMatchObject({
    width: 2,
    height: 6,
    radius: 1,
    layer: "bottom",
  })

  expect(circuit).toMatchPcbSnapshot(import.meta.path, { showCourtyards: true })
})
