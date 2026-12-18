import { expect, test } from "bun:test"
import type { PartsEngine } from "@tscircuit/props"
import { any_circuit_element, type AnyCircuitElement } from "circuit-json"
import { Fragment } from "react"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

const Wson6UnmarkedFootprint = () => (
  <footprint>
    {[1, 2, 3, 4, 5, 6].map((n) => (
      <Fragment key={n}>
        <smtpad
          portHints={[`pin${n}`]}
          shape="rect"
          width={0.45}
          height={0.3}
          pcbX={n <= 3 ? -0.975 : 0.975}
          pcbY={[0.65, 0, -0.65, -0.65, 0, 0.65][n - 1]}
        />
      </Fragment>
    ))}
    <smtpad portHints={["pin7"]} shape="rect" width={1} height={1.6} />
  </footprint>
)

const wson6PinLabels = {
  pin1: "OUT",
  pin2: "NC2",
  pin3: "GND",
  pin4: "EN",
  pin5: "NC5",
  pin6: "IN",
} as const

test("minimal bottom-side WSON-6 regulator without bottom pin 1 silkscreen mark warns and offers dot placement", async () => {
  const { circuit } = getTestFixture()
  circuit.add(
    <board width="12mm" height="12mm" routingDisabled schematicDisabled>
      <chip
        name="U1"
        layer="bottom"
        pcbRotation={180}
        pinLabels={wson6PinLabels}
        footprint={<Wson6UnmarkedFootprint />}
      />
    </board>,
  )

  await circuit.renderUntilSettled()

  const validated = circuit
    .getCircuitJson()
    .map((elm) => any_circuit_element.parse(JSON.parse(JSON.stringify(elm))))
  expect(validated.length).toBeGreaterThan(0)

  const warnings = circuit.db.pcb_manual_edit_conflict_warning.list()
  expect(warnings).toHaveLength(1)
  expect(warnings[0]!.message).toContain("IC U1 on bottom side")
  expect(warnings[0]!.message).toContain("lacks a pin 1 silkscreen mark")
  expect(warnings[0]!.message).toContain(
    "place a bottom silkscreen dot at (-1.64, -0.65) mm (radius 0.20 mm) near pin 1",
  )

  // Verify transformed pin 1 pad landed at (-0.975, -0.65) on bottom (flipY: x -> -x, then rotate 180°).
  const pin1Pad = circuit.db.pcb_smtpad
    .list()
    .find((pad) => pad.port_hints?.includes("pin1"))!
  if (pin1Pad.shape !== "rect") {
    throw new Error("Expected rect pin1 smtpad")
  }
  expect(pin1Pad.layer).toBe("bottom")
  expect(pin1Pad.x).toBeCloseTo(-0.975, 6)
  expect(pin1Pad.y).toBeCloseTo(-0.65, 6)
  expect(pin1Pad.width).toBe(0.45)
  expect(pin1Pad.height).toBe(0.3)

  // Repeated settled renders remain idempotent (no duplicate warnings).
  const firstSnapshot = structuredClone(circuit.getCircuitJson())
  await circuit.renderUntilSettled()
  expect(circuit.getCircuitJson()).toEqual(firstSnapshot)
})

test("top placements at 0°, 90°, and 180° place or offer pin 1 dot without altering copper, paste, or placement angles", async () => {
  const angles = [0, 90, 180] as const
  const xs = [-10, 0, 10] as const

  const { circuit: unmarkedCircuit } = getTestFixture()
  unmarkedCircuit.add(
    <board width={32} height={14} routingDisabled schematicDisabled>
      {angles.map((angle, i) => (
        <chip
          key={angle}
          name={`U_TOP_${angle}`}
          layer="top"
          pcbX={xs[i]}
          pcbY={0}
          pcbRotation={angle}
          pinLabels={wson6PinLabels}
          footprint={<Wson6UnmarkedFootprint />}
        />
      ))}
    </board>,
  )
  await unmarkedCircuit.renderUntilSettled()

  const { circuit: autoDotCircuit } = getTestFixture()
  autoDotCircuit.add(
    <board width={32} height={14} routingDisabled schematicDisabled>
      <pcbnotetext
        text="TOP SIDE WSON-6 AT 0°, 90°, 180° (TOP ROW: AUTO DOT, BOTTOM ROW: UNMARKED WARNING)"
        pcbY={5.6}
        fontSize={0.55}
      />
      {angles.map((angle, i) => (
        <Fragment key={angle}>
          <chip
            name={`U_DOT_${angle}`}
            layer="top"
            pcbX={xs[i]}
            pcbY={2.3}
            pcbRotation={angle}
            pin1Mark="auto"
            pinLabels={wson6PinLabels}
            footprint={<Wson6UnmarkedFootprint />}
          />
          <chip
            name={`U_WARN_${angle}`}
            layer="top"
            pcbX={xs[i]}
            pcbY={-2.5}
            pcbRotation={angle}
            pinLabels={wson6PinLabels}
            footprint={<Wson6UnmarkedFootprint />}
          />
        </Fragment>
      ))}
    </board>,
  )
  await autoDotCircuit.renderUntilSettled()

  // Compare copper, paste, and component placement angles with vs without pin1Mark="auto".
  const { circuit: markedOnlyCircuit } = getTestFixture()
  markedOnlyCircuit.add(
    <board width={32} height={14} routingDisabled schematicDisabled>
      {angles.map((angle, i) => (
        <chip
          key={angle}
          name={`U_TOP_${angle}`}
          layer="top"
          pcbX={xs[i]}
          pcbY={0}
          pcbRotation={angle}
          pin1Mark="auto"
          pinLabels={wson6PinLabels}
          footprint={<Wson6UnmarkedFootprint />}
        />
      ))}
    </board>,
  )
  await markedOnlyCircuit.renderUntilSettled()

  expect(markedOnlyCircuit.db.pcb_manual_edit_conflict_warning.list()).toEqual(
    [],
  )
  expect(
    unmarkedCircuit.db.pcb_manual_edit_conflict_warning.list(),
  ).toHaveLength(3)

  const stripIds = <T extends Record<string, unknown>>(items: T[]) =>
    items.map((item) => {
      const copy: Record<string, unknown> = {}
      for (const [k, v] of Object.entries(item)) {
        if (!k.endsWith("_id")) copy[k] = v
      }
      return copy
    })

  expect(stripIds(markedOnlyCircuit.db.pcb_smtpad.list())).toEqual(
    stripIds(unmarkedCircuit.db.pcb_smtpad.list()),
  )
  expect(stripIds(markedOnlyCircuit.db.pcb_solder_paste.list())).toEqual(
    stripIds(unmarkedCircuit.db.pcb_solder_paste.list()),
  )
  expect(stripIds(markedOnlyCircuit.db.pcb_component.list())).toEqual(
    stripIds(unmarkedCircuit.db.pcb_component.list()),
  )

  // Verify exact top-side dot coordinates at 0°, 90°, 180° relative to each chip center.
  const dots = markedOnlyCircuit.db.pcb_silkscreen_circle.list()
  expect(dots).toHaveLength(3)
  for (const dot of dots) {
    expect(dot.layer).toBe("top")
    expect(dot.is_filled).toBe(true)
  }
  expect({
    x: Number((dots[0]!.center.x - xs[0]).toFixed(3)),
    y: Number(dots[0]!.center.y.toFixed(3)),
  }).toEqual({ x: -1.635, y: 0.65 })
  expect({
    x: Number((dots[1]!.center.x - xs[1]).toFixed(3)),
    y: Number(dots[1]!.center.y.toFixed(3)),
  }).toEqual({ x: -0.65, y: -1.635 })
  expect({
    x: Number((dots[2]!.center.x - xs[2]).toFixed(3)),
    y: Number(dots[2]!.center.y.toFixed(3)),
  }).toEqual({ x: 1.635, y: -0.65 })

  await expect(autoDotCircuit).toMatchPcbSnapshot(
    import.meta.path.replace(".test.tsx", "-top-rotations.test.tsx"),
    {
      layer: "top",
      shouldDrawWarnings: true,
      showPinNumbers: true,
      showSolderPaste: true,
      width: 1200,
      height: 600,
    },
  )
})

test("mirrored bottom placements at 0°, 90°, and 180° place or offer bottom pin 1 dot without altering copper, paste, or placement angles", async () => {
  const angles = [0, 90, 180] as const
  const xs = [-10, 0, 10] as const

  const { circuit: unmarkedBottom } = getTestFixture()
  unmarkedBottom.add(
    <board width={32} height={14} routingDisabled schematicDisabled>
      {angles.map((angle, i) => (
        <chip
          key={angle}
          name={`U_BOT_${angle}`}
          layer="bottom"
          pcbX={xs[i]}
          pcbY={0}
          pcbRotation={angle}
          pinLabels={wson6PinLabels}
          footprint={<Wson6UnmarkedFootprint />}
        />
      ))}
    </board>,
  )
  await unmarkedBottom.renderUntilSettled()

  const { circuit: markedBottom } = getTestFixture()
  markedBottom.add(
    <board width={32} height={14} routingDisabled schematicDisabled>
      {angles.map((angle, i) => (
        <chip
          key={angle}
          name={`U_BOT_${angle}`}
          layer="bottom"
          pcbX={xs[i]}
          pcbY={0}
          pcbRotation={angle}
          pin1Mark
          pinLabels={wson6PinLabels}
          footprint={<Wson6UnmarkedFootprint />}
        />
      ))}
    </board>,
  )
  await markedBottom.renderUntilSettled()

  expect(markedBottom.db.pcb_manual_edit_conflict_warning.list()).toEqual([])
  const bottomWarnings =
    unmarkedBottom.db.pcb_manual_edit_conflict_warning.list()
  expect(bottomWarnings).toHaveLength(3)
  for (const warning of bottomWarnings) {
    expect(warning.message).toContain("on bottom side")
  }

  const stripIds = <T extends Record<string, unknown>>(items: T[]) =>
    items.map((item) => {
      const copy: Record<string, unknown> = {}
      for (const [k, v] of Object.entries(item)) {
        if (!k.endsWith("_id")) copy[k] = v
      }
      return copy
    })

  expect(stripIds(markedBottom.db.pcb_smtpad.list())).toEqual(
    stripIds(unmarkedBottom.db.pcb_smtpad.list()),
  )
  expect(stripIds(markedBottom.db.pcb_solder_paste.list())).toEqual(
    stripIds(unmarkedBottom.db.pcb_solder_paste.list()),
  )
  expect(stripIds(markedBottom.db.pcb_component.list())).toEqual(
    stripIds(unmarkedBottom.db.pcb_component.list()),
  )

  // Mirrored bottom-side dot coordinates at 0° (flipY: x -> -x), 90° (rotate(90) * flipY), 180° (rotate(180) * flipY).
  const dots = markedBottom.db.pcb_silkscreen_circle.list()
  expect(dots).toHaveLength(3)
  for (const dot of dots) {
    expect(dot.layer).toBe("bottom")
    expect(dot.is_filled).toBe(true)
  }
  expect({
    x: Number((dots[0]!.center.x - xs[0]).toFixed(3)),
    y: Number(dots[0]!.center.y.toFixed(3)),
  }).toEqual({ x: 1.635, y: 0.65 })
  expect({
    x: Number((dots[1]!.center.x - xs[1]).toFixed(3)),
    y: Number(dots[1]!.center.y.toFixed(3)),
  }).toEqual({ x: -0.65, y: 1.635 })
  expect({
    x: Number((dots[2]!.center.x - xs[2]).toFixed(3)),
    y: Number(dots[2]!.center.y.toFixed(3)),
  }).toEqual({ x: -1.635, y: -0.65 })

  const { circuit: visualBottom } = getTestFixture()
  visualBottom.add(
    <board width={32} height={14} routingDisabled schematicDisabled>
      {angles.map((angle, i) => (
        <Fragment key={angle}>
          <chip
            name={`U_BDOT_${angle}`}
            layer="bottom"
            pcbX={xs[i]}
            pcbY={2.3}
            pcbRotation={angle}
            pin1Mark
            pinLabels={wson6PinLabels}
            footprint={<Wson6UnmarkedFootprint />}
          />
          <chip
            name={`U_BWARN_${angle}`}
            layer="bottom"
            pcbX={xs[i]}
            pcbY={-2.5}
            pcbRotation={angle}
            pinLabels={wson6PinLabels}
            footprint={<Wson6UnmarkedFootprint />}
          />
        </Fragment>
      ))}
    </board>,
  )
  await visualBottom.renderUntilSettled()

  await expect(visualBottom).toMatchPcbSnapshot(
    import.meta.path.replace(".test.tsx", "-bottom-rotations.test.tsx"),
    {
      layer: "bottom",
      shouldDrawWarnings: true,
      showPinNumbers: true,
      showSolderPaste: true,
      width: 1200,
      height: 600,
    },
  )
})

test("already marked ICs, explicitly identified custom marks, and intentional omissions emit no warning while wrong-face marks still warn", async () => {
  const { circuit } = getTestFixture()
  circuit.add(
    <board width={30} height={16} routingDisabled schematicDisabled>
      {/* 1. Custom WSON-6 on bottom with proper footprint silkscreen dot (auto-flips to bottom) */}
      <chip
        name="U_MARKED_DOT"
        layer="bottom"
        pcbX={-9}
        pcbY={3.5}
        pcbRotation={180}
        pinLabels={wson6PinLabels}
        footprint={
          <footprint>
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <Fragment key={n}>
                <smtpad
                  portHints={[`pin${n}`]}
                  shape="rect"
                  width={0.45}
                  height={0.3}
                  pcbX={n <= 3 ? -0.975 : 0.975}
                  pcbY={[0.65, 0, -0.65, -0.65, 0, 0.65][n - 1]}
                />
              </Fragment>
            ))}
            <smtpad portHints={["pin7"]} shape="rect" width={1} height={1.6} />
            <silkscreencircle radius={0.2} isFilled pcbX={-1.6} pcbY={0.65} />
          </footprint>
        }
      />

      {/* 2. Standard footprinter SOIC-8 on bottom (has pin-1 notch) */}
      <chip
        name="U_SOIC8"
        layer="bottom"
        pcbX={0}
        pcbY={3.5}
        pcbRotation={90}
        footprint="soic8"
      />

      {/* 3. Explicitly identified custom silkscreen mark via isPin1Mark */}
      <chip
        name="U_CUSTOM"
        layer="bottom"
        pcbX={9}
        pcbY={3.5}
        pinLabels={wson6PinLabels}
        footprint={
          <footprint>
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <Fragment key={n}>
                <smtpad
                  portHints={[`pin${n}`]}
                  shape="rect"
                  width={0.45}
                  height={0.3}
                  pcbX={n <= 3 ? -0.975 : 0.975}
                  pcbY={[0.65, 0, -0.65, -0.65, 0, 0.65][n - 1]}
                />
              </Fragment>
            ))}
            <silkscreenrect width={2.2} height={2.2} />
            <silkscreenline
              isPin1Mark
              x1={-1.1}
              y1={-1.1}
              x2={1.1}
              y2={1.1}
              strokeWidth={0.1}
            />
          </footprint>
        }
      />

      {/* 4. Intentional omission via omitPin1Mark */}
      <chip
        name="U_OMITTED"
        layer="bottom"
        pcbX={-9}
        pcbY={-3.5}
        omitPin1Mark
        pinLabels={wson6PinLabels}
        footprint={<Wson6UnmarkedFootprint />}
      />

      {/* 5. Wrong-face trap: standalone dot placed on TOP at exact transformed pin 1 XY while IC is on BOTTOM -> MUST WARN! */}
      <chip
        name="U_WRONG_FACE"
        layer="bottom"
        pcbX={5}
        pcbY={-3.5}
        pcbRotation={180}
        pinLabels={wson6PinLabels}
        footprint={<Wson6UnmarkedFootprint />}
      />
      <silkscreencircle
        layer="top"
        pcbX={3.365}
        pcbY={-4.15}
        radius={0.2}
        isFilled
      />
    </board>,
  )

  await circuit.renderUntilSettled()

  const warnings = circuit.db.pcb_manual_edit_conflict_warning.list()
  expect(warnings).toHaveLength(1)
  expect(warnings[0]!.message).toContain(
    "IC U_WRONG_FACE on bottom side lacks a pin 1 silkscreen mark on bottom silkscreen",
  )

  await expect(circuit).toMatchPcbSnapshot(
    import.meta.path.replace(".test.tsx", "-already-marked.test.tsx"),
    {
      layer: "bottom",
      shouldDrawWarnings: true,
      showPinNumbers: true,
      width: 1100,
      height: 620,
    },
  )
})

test("crowded IC footprint near board edge and neighboring artwork suggests an assembly drawing instead of placing an overlapping dot", async () => {
  const { circuit } = getTestFixture()
  circuit.add(
    <board width={3.2} height={2.5} routingDisabled schematicDisabled>
      <chip
        name="U_TIGHT"
        layer="bottom"
        pcbRotation={180}
        pin1Mark="auto"
        pinLabels={wson6PinLabels}
        footprint={<Wson6UnmarkedFootprint />}
      />
      {/* Neighboring bottom-side silkscreen blocking top/bottom escape around pin 1 */}
      <silkscreenline
        layer="bottom"
        x1={0.3}
        y1={1.05}
        x2={1.5}
        y2={1.05}
        strokeWidth={0.15}
      />
      <silkscreenline
        layer="bottom"
        x1={0.3}
        y1={-1.05}
        x2={1.5}
        y2={-1.05}
        strokeWidth={0.15}
      />
    </board>,
  )

  await circuit.renderUntilSettled()

  // Auto-dot must not be placed because no candidate clears mask openings, silkscreen, and board edge.
  expect(circuit.db.pcb_silkscreen_circle.list()).toEqual([])

  const warnings = circuit.db.pcb_manual_edit_conflict_warning.list()
  expect(warnings).toHaveLength(1)
  expect(warnings[0]!.message).toContain("IC U_TIGHT on bottom side")
  expect(warnings[0]!.message).toContain("assembly drawing")

  await expect(circuit).toMatchPcbSnapshot(
    import.meta.path.replace(".test.tsx", "-crowded.test.tsx"),
    {
      layer: "bottom",
      shouldDrawWarnings: true,
      showPinNumbers: true,
      width: 800,
      height: 600,
    },
  )
})

test("pin 1 silkscreen warning and dot placement stay independent of supplier rotation corrections", async () => {
  // Supplier part footprint has pin 1 rotated 180° relative to local footprint.
  const supplierCircuitJson: AnyCircuitElement[] = [
    {
      type: "source_component",
      source_component_id: "sup_sc_1",
      name: "U1",
      ftype: "simple_chip",
    },
    ...[1, 2, 3, 4, 5, 6].map(
      (n): AnyCircuitElement => ({
        type: "pcb_smtpad",
        pcb_smtpad_id: `sup_pad_${n}`,
        shape: "rect",
        layer: "top",
        width: 0.45,
        height: 0.3,
        x: n <= 3 ? 0.975 : -0.975,
        y: [-0.65, 0, 0.65, 0.65, 0, -0.65][n - 1]!,
        port_hints: [`pin${n}`, `${n}`],
      }),
    ),
  ]

  const partsEngine: PartsEngine = {
    findPart: async () => ({}),
    fetchPartCircuitJson: async () => supplierCircuitJson,
  }

  const { circuit: withSupplier } = getTestFixture({
    platform: {
      partsEngine,
      enablePartOrientationAnalysis: true,
    },
  })
  withSupplier.add(
    <board
      width={12}
      height={12}
      partsEngine={partsEngine}
      routingDisabled
      schematicDisabled
    >
      <chip
        name="U1"
        layer="bottom"
        pcbRotation={180}
        supplierPartNumbers={{ jlcpcb: ["C999999"] }}
        pinLabels={wson6PinLabels}
        footprint={<Wson6UnmarkedFootprint />}
      />
    </board>,
  )
  await withSupplier.renderUntilSettled()

  const { circuit: withoutSupplier } = getTestFixture({
    platform: {
      enablePartOrientationAnalysis: false,
    },
  })
  withoutSupplier.add(
    <board width={12} height={12} routingDisabled schematicDisabled>
      <chip
        name="U1"
        layer="bottom"
        pcbRotation={180}
        pinLabels={wson6PinLabels}
        footprint={<Wson6UnmarkedFootprint />}
      />
    </board>,
  )
  await withoutSupplier.renderUntilSettled()

  const pcbCompWithSupplier = withSupplier.db.pcb_component.list()[0]!
  expect(pcbCompWithSupplier.supplier_pin1_location_map).toEqual({
    jlcpcb: "rightside_bottom",
  })
  expect(pcbCompWithSupplier.rotation).toBe(180)

  const warnWithSupplier =
    withSupplier.db.pcb_manual_edit_conflict_warning.list()
  const warnWithoutSupplier =
    withoutSupplier.db.pcb_manual_edit_conflict_warning.list()
  expect(warnWithSupplier).toHaveLength(1)
  expect(warnWithSupplier[0]!.message).toBe(warnWithoutSupplier[0]!.message)
})

test("passives, non-IC refdes chips, 3-pin asymmetric SOT-23, and board-level same-face pin 1 marks do not emit false warnings", async () => {
  const { circuit } = getTestFixture()
  circuit.add(
    <board width={36} height={14} routingDisabled schematicDisabled>
      <resistor name="R1" resistance="10k" footprint="0402" pcbX={-14} />
      <capacitor name="C1" capacitance="100nF" footprint="0603" pcbX={-10} />
      <chip name="J1" pcbX={-5} footprint={<Wson6UnmarkedFootprint />} />
      <chip name="U_SOT23" pcbX={0} footprint="sot23" />
      <chip
        name="U_BOARD_DOT"
        layer="bottom"
        pcbX={6}
        pcbRotation={180}
        pinLabels={wson6PinLabels}
        footprint={<Wson6UnmarkedFootprint />}
      />
      <silkscreencircle
        layer="bottom"
        pcbX={6 - 1.635}
        pcbY={-0.65}
        radius={0.2}
        isFilled
      />
      <chip
        name="U_PIN1FOR"
        layer="bottom"
        pcbX={13}
        pinLabels={wson6PinLabels}
        footprint={<Wson6UnmarkedFootprint />}
      />
      <silkscreentext
        layer="bottom"
        pin1For="U_PIN1FOR"
        text="P1"
        pcbX={13 + 2.2}
        pcbY={1.5}
        fontSize={0.4}
      />
    </board>,
  )

  await circuit.renderUntilSettled()
  expect(circuit.db.pcb_manual_edit_conflict_warning.list()).toEqual([])
})
