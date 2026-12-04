import { expect, test } from "bun:test"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

const makeFootprint = (label: string, textRotation?: number) => (
  <footprint>
    <smtpad
      shape="rect"
      portHints={["pin1"]}
      pcbX={-1.1}
      pcbY={0}
      width={1.1}
      height={0.9}
    />
    <smtpad
      shape="rect"
      portHints={["pin2"]}
      pcbX={1.1}
      pcbY={0}
      width={1.1}
      height={0.9}
    />
    <silkscreentext
      text={label}
      pcbX={0}
      pcbY={1.5}
      fontSize={1}
      pcbRotation={textRotation}
    />
  </footprint>
)

test("SilkscreenText composes parent rotation and bottom-layer reflection", async () => {
  const { circuit } = getTestFixture()

  circuit.add(
    <board width="24mm" height="14mm" routingDisabled>
      <chip
        name="U1"
        layer="bottom"
        pcbX={-8.5}
        pcbY={3.5}
        pcbRotation={0}
        footprint={makeFootprint("B0")}
      />
      <chip
        name="U2"
        layer="bottom"
        pcbX={-3}
        pcbY={3.5}
        pcbRotation={45}
        footprint={makeFootprint("B45")}
      />
      <chip
        name="U3"
        layer="bottom"
        pcbX={2.5}
        pcbY={3.5}
        pcbRotation={90}
        footprint={makeFootprint("B90")}
      />
      <chip
        name="U4"
        layer="bottom"
        pcbX={8}
        pcbY={3.5}
        pcbRotation={180}
        footprint={makeFootprint("B180")}
      />
      <chip
        name="U5"
        layer="bottom"
        pcbX={-8.5}
        pcbY={-3.5}
        pcbRotation={270}
        footprint={makeFootprint("B270")}
      />
      <chip
        name="U6"
        layer="bottom"
        pcbX={-3}
        pcbY={-3.5}
        pcbRotation={30}
        footprint={makeFootprint("B30_15", 15)}
      />
      <chip
        name="U7"
        layer="top"
        pcbX={2.5}
        pcbY={-3.5}
        pcbRotation={45}
        footprint={makeFootprint("T45")}
      />
      <chip
        name="U8"
        layer="top"
        pcbX={8}
        pcbY={-3.5}
        pcbRotation={30}
        footprint={makeFootprint("T30_15", 15)}
      />
    </board>,
  )

  await circuit.renderUntilSettled()

  const textsByLabel = Object.fromEntries(
    circuit.db.pcb_silkscreen_text
      .list()
      .map((entry) => [entry.text, entry] as const),
  )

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

  expect(textsByLabel.B30_15?.layer).toBe("bottom")
  expect(textsByLabel.B30_15?.ccw_rotation).toBeCloseTo(15, 5)

  expect(textsByLabel.T45?.layer).toBe("top")
  expect(textsByLabel.T45?.ccw_rotation).toBeCloseTo(45, 5)

  expect(textsByLabel.T30_15?.layer).toBe("top")
  expect(textsByLabel.T30_15?.ccw_rotation).toBeCloseTo(45, 5)

  await expect(circuit).toMatchPcbSnapshot(import.meta.path)
  await expect(circuit).toMatch3dSnapshot(import.meta.path, {
    snapshotSuffix: "top",
  })
  await expect(circuit).toMatch3dSnapshot(import.meta.path, {
    cameraPreset: "bottom_angled",
    snapshotSuffix: "bottom",
  })
})

test("SilkscreenText composes nested group rotations with local pcbRotation", async () => {
  const { circuit } = getTestFixture()

  circuit.add(
    <board width="12mm" height="8mm" routingDisabled>
      <group name="G_OUTER" pcbRotation={20}>
        <group name="G_INNER" pcbRotation={10}>
          <silkscreentext text="GRP_TOP" pcbRotation={15} fontSize={1} />
          <silkscreentext
            text="GRP_BOT"
            layer="bottom"
            pcbY={-2}
            pcbRotation={15}
            fontSize={1}
          />
        </group>
      </group>
    </board>,
  )

  await circuit.renderUntilSettled()

  const textsByLabel = Object.fromEntries(
    circuit.db.pcb_silkscreen_text
      .list()
      .map((entry) => [entry.text, entry] as const),
  )

  expect(textsByLabel.GRP_TOP?.layer).toBe("top")
  expect(textsByLabel.GRP_TOP?.ccw_rotation).toBeCloseTo(45, 5)

  expect(textsByLabel.GRP_BOT?.layer).toBe("bottom")
  expect(textsByLabel.GRP_BOT?.ccw_rotation).toBeCloseTo(45, 5)
})

test("SilkscreenText preserves layer and rotation across subcircuit circuitJson round-trip", async () => {
  const { circuit: sourceCircuit } = getTestFixture()

  sourceCircuit.add(
    <board width="20mm" height="12mm" routingDisabled>
      <resistor
        name="R_BOT"
        resistance="1k"
        footprint="0402"
        layer="bottom"
        pcbX={-5}
        pcbY={0}
        pcbRotation={90}
      />
      <chip
        name="U_BOT"
        layer="bottom"
        pcbX={0}
        pcbY={0}
        pcbRotation={45}
        footprint={makeFootprint("U_BOT")}
      />
      <silkscreentext
        text="STANDALONE_BOT"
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
    roundTripCircuit.db.pcb_silkscreen_text
      .list()
      .map((entry) => [entry.text, entry] as const),
  )

  expect(textsByLabel.R_BOT?.layer).toBe("bottom")
  expect(textsByLabel.R_BOT?.ccw_rotation).toBeCloseTo(90, 5)

  expect(textsByLabel.U_BOT?.layer).toBe("bottom")
  expect(textsByLabel.U_BOT?.ccw_rotation).toBeCloseTo(45, 5)

  expect(textsByLabel.STANDALONE_BOT?.layer).toBe("bottom")
  expect(textsByLabel.STANDALONE_BOT?.ccw_rotation).toBeCloseTo(35, 5)
})
