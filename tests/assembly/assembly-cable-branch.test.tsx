import { expect, test } from "bun:test"
import { assembly } from "lib"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("a branched cable fans out to one connector per branch and draws as a harness sheet", async () => {
  const { circuit } = getTestFixture()
  circuit.add(
    <assembly.device>
      <board width={60} height={30} routingDisabled>
        <connector
          name="J1"
          standard="jst_sh"
          pinCount={6}
          pcbX={-20}
          footprint="jst6_sh"
        />
        <connector
          name="J2"
          standard="jst_ph"
          pinCount={3}
          pcbX={18}
          pcbY={8}
          footprint="jst3_ph"
        />
        <connector
          name="J3"
          standard="jst_ph"
          pinCount={3}
          pcbX={18}
          pcbY={-8}
          footprint="jst3_ph"
        />
      </board>
      <assembly.cable
        name="SENSOR_Y_CABLE"
        from=".J1"
        fromConnectorName="P1"
        wireAwg="28awg"
        breakoutDistance="60mm"
        breakoutDistanceTolerance="5mm"
      >
        <assembly.cablebranch
          to=".J2"
          toConnectorName="P2"
          length="150mm"
          lengthTolerance="5mm"
        >
          <assembly.cablewire fromPin={1} toPin={1} name="VCC" color="black" />
          <assembly.cablewire fromPin={2} toPin={2} name="SDA" color="black" />
          <assembly.cablewire fromPin={3} toPin={3} name="GND" color="black" />
        </assembly.cablebranch>
        <assembly.cablebranch
          to=".J3"
          toConnectorName="P3"
          length="200mm"
          lengthTolerance="5mm"
        >
          <assembly.cablewire fromPin={4} toPin={1} name="VCC" color="black" />
          <assembly.cablewire fromPin={5} toPin={2} name="SCL" color="black" />
          <assembly.cablewire fromPin={6} toPin={3} name="GND" color="black" />
        </assembly.cablebranch>
      </assembly.cable>
      <assembly.drawing.page size="iso_a4" anchorAlignment="bottom_left">
        <assembly.drawing.titleblock
          title="SH-6P TO 2x PH-3P Y CABLE, 28AWG"
          identificationNumber="SENSOR-Y-CABLE"
          revisionIndex="A"
          legalOwner="tscircuit"
          creator="tscircuit"
          dateOfIssue="2026-12-05"
          sheetNumber={1}
          numberOfSheets={1}
        />
        <assembly.drawing.harnessview
          name="harness"
          cableRef="SENSOR_Y_CABLE"
          centerX={148.5}
          centerY={152}
          width={230}
          height={92}
          showBalloons
        />
        <assembly.drawing.wiringtable
          cableRef="SENSOR_Y_CABLE"
          title="WIRING"
          paperX={10}
          paperY={100}
          anchorAlignment="top_left"
        />
        <assembly.drawing.bomtable
          partRef="SENSOR_Y_CABLE"
          paperX={292}
          paperY={100}
          anchorAlignment="top_right"
        />
      </assembly.drawing.page>
    </assembly.device>,
  )
  await circuit.renderUntilSettled()

  const cable = circuit.db.cad_cable.list()[0]!
  expect(cable).toMatchObject({
    name: "SENSOR_Y_CABLE",
    from_connector_name: "P1",
    from_connector_cableprinter_string: "jst_sh_pins6",
    breakout_distance: 60,
    breakout_distance_tolerance: 5,
  })
  // The far ends, lengths and routes belong to the branches.
  expect(cable.to_source_component_id).toBeUndefined()
  expect(cable.cableprinter_string).toBeUndefined()
  expect(cable.path).toBeUndefined()
  const branches = circuit.db.cad_cable_branch.list()
  expect(
    branches.map((branch) => [
      branch.cad_cable_id,
      branch.to_connector_name,
      branch.to_connector_cableprinter_string,
      branch.nominal_length,
      branch.length_tolerance,
    ]),
  ).toEqual([
    [cable.cad_cable_id, "P2", "jst_ph_pins3", 150, 5],
    [cable.cad_cable_id, "P3", "jst_ph_pins3", 200, 5],
  ])
  // Both legs leave the from connector's wire exit.
  expect(branches[0]!.path[0]).toEqual(branches[1]!.path[0]!)
  expect(branches[0]!.path.at(-1)!.y).toBeGreaterThan(
    branches[1]!.path.at(-1)!.y,
  )
  const branchIndex = (id?: string) =>
    branches.findIndex((branch) => branch.cad_cable_branch_id === id)
  expect(
    circuit.db.cad_cable_wire
      .list()
      .map((wire) => [
        wire.from_pin_number,
        branchIndex(wire.cad_cable_branch_id),
        wire.to_pin_number,
        wire.wire_awg,
      ]),
  ).toEqual([
    [1, 0, 1, 28],
    [2, 0, 2, 28],
    [3, 0, 3, 28],
    [4, 1, 1, 28],
    [5, 1, 2, 28],
    [6, 1, 3, 28],
  ])

  const cableBomItem = circuit.db.cad_assembly_bom_item
    .list()
    .find((item) => item.name === "SENSOR_Y_CABLE")!
  // Legs of different lengths order different cut lengths of the same wire.
  expect(
    circuit.db.cad_assembly_bom_item
      .list()
      .filter(
        (item) =>
          item.parent_cad_assembly_bom_item_id ===
          cableBomItem.cad_assembly_bom_item_id,
      )
      .map((item) => [item.name, item.quantity]),
  ).toEqual([
    ["28 AWG wire, black, 150 mm", 3],
    ["28 AWG wire, black, 200 mm", 3],
    ["JST SH housing, 6 position", 1],
    ["JST SH crimp contact", 6],
    ["JST PH housing, 3 position", 2],
    ["JST PH crimp contact", 6],
  ])

  const view = circuit.db.drawing_wiring_harness_view.list()[0]!
  const [wiring] = circuit.db.drawing_table.list()
  expect(wiring!.column_widths).toEqual([14, 24, 24, 24, 16, 14])
  // A branched wiring list names the connector each wire lands on.
  expect(
    circuit.db.drawing_table_cell
      .list()
      .filter((cell) => cell.drawing_table_id === wiring!.drawing_table_id)
      .map((cell) => cell.text)
      .slice(0, 19),
  ).toEqual([
    "WIRING",
    "P1",
    "SIGNAL",
    "COLOR",
    "AWG",
    "TO",
    "PIN",
    "1",
    "VCC",
    "Black",
    "28",
    "P2",
    "1",
    "2",
    "SDA",
    "Black",
    "28",
    "P2",
    "2",
  ])
  // The upper branch is called out from above and the lower from below.
  expect(
    circuit.db.drawing_balloon
      .list()
      .map((balloon) => [
        balloon.harness_target,
        branchIndex(balloon.cad_cable_branch_id),
        balloon.texts,
        balloon.anchor_alignment,
        balloon.anchor_position,
        balloon.drawing_wiring_harness_view_id,
      ]),
  ).toEqual([
    [
      "from_connector",
      -1,
      ["4", "3"],
      "top_right",
      { x: 54.5, y: 191 },
      view.drawing_wiring_harness_view_id,
    ],
    [
      "wires",
      -1,
      ["1", "2"],
      "top_center",
      { x: 102.5, y: 191 },
      view.drawing_wiring_harness_view_id,
    ],
    [
      "to_connector",
      0,
      ["6", "5"],
      "top_left",
      { x: 242.5, y: 191 },
      view.drawing_wiring_harness_view_id,
    ],
    [
      "to_connector",
      1,
      ["6", "5"],
      "bottom_left",
      { x: 242.5, y: 113 },
      view.drawing_wiring_harness_view_id,
    ],
  ])
  await expect(circuit).toMatchDrawingSnapshot(import.meta.path)
  // Rendering again leaves one set of records.
  circuit.render()
  expect(circuit.db.cad_cable.list()).toHaveLength(1)
  expect(circuit.db.cad_cable_branch.list()).toHaveLength(2)
  expect(circuit.db.cad_cable_wire.list()).toHaveLength(6)
  expect(circuit.db.cad_assembly_bom_item.list()).toHaveLength(7)
  expect(circuit.db.drawing_balloon.list()).toHaveLength(4)
})
