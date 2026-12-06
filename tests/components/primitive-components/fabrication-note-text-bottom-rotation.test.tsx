import { expect, test } from "bun:test"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

const makeFootprint = (label: string, textRotation?: number) => (
  <footprint>
    <smtpad
      shape="rect"
      portHints={["pin1"]}
      pcbX={-1.3}
      pcbY={0}
      width={1.2}
      height={1.2}
    />
    <smtpad
      shape="rect"
      portHints={["pin2"]}
      pcbX={1.3}
      pcbY={0}
      width={0.8}
      height={0.8}
    />
    <fabricationnotetext
      text={label}
      pcbX={0}
      pcbY={2.2}
      fontSize={1.1}
      pcbRotation={textRotation}
    />
  </footprint>
)

test("FabricationNoteText preserves component rotation on bottom-side footprints", async () => {
  const { circuit } = getTestFixture()

  circuit.add(
    <board width="52mm" height="32mm" routingDisabled>
      <fabricationnotetext
        text="BOARD BOTTOM"
        layer="bottom"
        pcbX={-11}
        pcbY={12}
        fontSize={1.1}
      />
      <fabricationnotetext
        text="BOARD BOT 45"
        layer="bottom"
        pcbX={12}
        pcbY={12}
        pcbRotation={45}
        fontSize={1.1}
      />

      <pcbnotetext text="top 45" pcbX={-17} pcbY={-1.2} fontSize={0.85} />
      <pcbnotetext text="bottom 0" pcbX={0} pcbY={-1.2} fontSize={0.85} />
      <pcbnotetext text="bottom 45" pcbX={17} pcbY={-1.2} fontSize={0.85} />
      <pcbnotetext text="bottom 90" pcbX={-17} pcbY={-13.5} fontSize={0.85} />
      <pcbnotetext text="bottom 180" pcbX={0} pcbY={-13.5} fontSize={0.85} />
      <pcbnotetext text="bottom 270" pcbX={17} pcbY={-13.5} fontSize={0.85} />

      <chip
        name="U1"
        layer="top"
        pcbX={-17}
        pcbY={3}
        pcbRotation={45}
        footprint={makeFootprint("T45")}
      />
      <chip
        name="U2"
        layer="bottom"
        pcbX={0}
        pcbY={3}
        pcbRotation={0}
        footprint={makeFootprint("B0")}
      />
      <chip
        name="U3"
        layer="bottom"
        pcbX={17}
        pcbY={3}
        pcbRotation={45}
        footprint={makeFootprint("B45")}
      />
      <chip
        name="U4"
        layer="bottom"
        pcbX={-17}
        pcbY={-8.5}
        pcbRotation={90}
        footprint={makeFootprint("B90")}
      />
      <chip
        name="U5"
        layer="bottom"
        pcbX={0}
        pcbY={-8.5}
        pcbRotation={180}
        footprint={makeFootprint("B180")}
      />
      <chip
        name="U6"
        layer="bottom"
        pcbX={17}
        pcbY={-8.5}
        pcbRotation={270}
        footprint={makeFootprint("B270")}
      />
    </board>,
  )

  await circuit.renderUntilSettled()

  await expect(circuit).toMatchPcbSnapshot(import.meta.path)

  const textsByLabel = Object.fromEntries(
    circuit.db.pcb_fabrication_note_text
      .list()
      .map((entry) => [entry.text, entry] as const),
  )

  expect(textsByLabel["BOARD BOTTOM"]).toMatchObject({
    layer: "bottom",
    ccw_rotation: 0,
  })
  expect(textsByLabel["BOARD BOT 45"]?.layer).toBe("bottom")
  expect(textsByLabel["BOARD BOT 45"]?.ccw_rotation).toBeCloseTo(45, 5)

  expect(textsByLabel.T45?.layer).toBe("top")
  expect(textsByLabel.T45?.ccw_rotation).toBeCloseTo(45, 5)

  expect(textsByLabel.B0?.layer).toBe("bottom")
  expect(textsByLabel.B0?.ccw_rotation).toBeCloseTo(0, 5)

  expect(textsByLabel.B45?.layer).toBe("bottom")
  expect(textsByLabel.B45?.ccw_rotation).toBeCloseTo(45, 5)

  expect(textsByLabel.B90?.layer).toBe("bottom")
  expect(textsByLabel.B90?.ccw_rotation).toBeCloseTo(90, 5)

  expect(textsByLabel.B180?.layer).toBe("bottom")
  expect(textsByLabel.B180?.ccw_rotation).toBeCloseTo(180, 5)

  expect(textsByLabel.B270?.layer).toBe("bottom")
  expect(textsByLabel.B270?.ccw_rotation).toBeCloseTo(270, 5)
})

test("FabricationNoteText composes nested group rotations and local pcbRotation", async () => {
  const { circuit } = getTestFixture()

  circuit.add(
    <board width="24mm" height="16mm" routingDisabled>
      <group name="G_OUTER" pcbRotation={20}>
        <group name="G_INNER" pcbRotation={10}>
          <fabricationnotetext text="GRP_TOP" pcbRotation={15} fontSize={1} />
          <fabricationnotetext
            text="GRP_BOT_DIRECT"
            layer="bottom"
            pcbY={-2}
            pcbRotation={15}
            fontSize={1}
          />
          <chip
            name="U_GRP_TOP"
            layer="top"
            pcbX={-6}
            pcbRotation={15}
            footprint={makeFootprint("CHIP_TOP_LOCAL", 10)}
          />
          <chip
            name="U_GRP_BOT"
            layer="bottom"
            pcbX={6}
            pcbRotation={15}
            footprint={makeFootprint("CHIP_BOT_LOCAL", 10)}
          />
        </group>
      </group>
      <chip
        name="U_BOT_ZERO"
        layer="bottom"
        pcbY={-5}
        pcbRotation={30}
        footprint={makeFootprint("CHIP_BOT_ZERO", 30)}
      />
    </board>,
  )

  await circuit.renderUntilSettled()

  const textsByLabel = Object.fromEntries(
    circuit.db.pcb_fabrication_note_text
      .list()
      .map((entry) => [entry.text, entry] as const),
  )

  expect(textsByLabel.GRP_TOP?.layer).toBe("top")
  expect(textsByLabel.GRP_TOP?.ccw_rotation).toBeCloseTo(45, 5)

  expect(textsByLabel.GRP_BOT_DIRECT?.layer).toBe("bottom")
  expect(textsByLabel.GRP_BOT_DIRECT?.ccw_rotation).toBeCloseTo(45, 5)

  expect(textsByLabel.CHIP_TOP_LOCAL?.layer).toBe("top")
  expect(textsByLabel.CHIP_TOP_LOCAL?.ccw_rotation).toBeCloseTo(55, 5)

  expect(textsByLabel.CHIP_BOT_LOCAL?.layer).toBe("bottom")
  expect(textsByLabel.CHIP_BOT_LOCAL?.ccw_rotation).toBeCloseTo(35, 5)

  expect(textsByLabel.CHIP_BOT_ZERO).toMatchObject({
    layer: "bottom",
    ccw_rotation: 0,
  })
})

test("FabricationNoteText preserves layer and rotation across subcircuit circuitJson round-trip", async () => {
  const { circuit: sourceCircuit } = getTestFixture()

  sourceCircuit.add(
    <board width="20mm" height="12mm" routingDisabled>
      <chip
        name="U_BOT_0"
        layer="bottom"
        pcbX={-5}
        pcbY={0}
        footprint={makeFootprint("RT_B0")}
      />
      <chip
        name="U_BOT_45"
        layer="bottom"
        pcbX={0}
        pcbY={0}
        pcbRotation={45}
        footprint={makeFootprint("RT_B45")}
      />
      <fabricationnotetext
        text="RT_STANDALONE_BOT"
        layer="bottom"
        pcbX={5}
        pcbY={0}
        pcbRotation={35}
        fontSize={1}
      />
    </board>,
  )

  await sourceCircuit.renderUntilSettled()

  const { circuit: roundTripCircuit } = getTestFixture()
  roundTripCircuit.add(
    <board width="20mm" height="12mm" routingDisabled>
      <subcircuit
        name="S1"
        circuitJson={sourceCircuit.getCircuitJson()}
        pcbX={0}
        pcbY={0}
      />
    </board>,
  )

  await roundTripCircuit.renderUntilSettled()

  const textsByLabel = Object.fromEntries(
    roundTripCircuit.db.pcb_fabrication_note_text
      .list()
      .map((entry) => [entry.text, entry] as const),
  )

  expect(textsByLabel.RT_B0?.layer).toBe("bottom")
  expect(textsByLabel.RT_B0?.ccw_rotation).toBeCloseTo(0, 5)

  expect(textsByLabel.RT_B45?.layer).toBe("bottom")
  expect(textsByLabel.RT_B45?.ccw_rotation).toBeCloseTo(45, 5)

  expect(textsByLabel.RT_STANDALONE_BOT?.layer).toBe("bottom")
  expect(textsByLabel.RT_STANDALONE_BOT?.ccw_rotation).toBeCloseTo(35, 5)
})
