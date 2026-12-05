import { expect, test } from "bun:test"
import { assembly } from "lib"
import { AssemblyCable } from "lib/components/primitive-components/AssemblyCable"
import { AssemblyCableBranch } from "lib/components/primitive-components/AssemblyCableBranch"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("editing a branch updates a three-way cable in place", async () => {
  const { circuit } = getTestFixture()
  circuit.add(
    <assembly.device>
      <board width={60} height={40} routingDisabled>
        <connector
          name="J1"
          standard="jst_ph"
          pinCount={6}
          pcbX={-20}
          footprint="jst6_ph"
        />
        {[12, 0, -12].map((pcbY, index) => (
          <connector
            key={pcbY}
            name={`J${index + 2}`}
            standard="jst_ph"
            pinCount={2}
            pcbX={18}
            pcbY={pcbY}
            footprint="jst2_ph"
          />
        ))}
      </board>
      <assembly.cable name="FAN_OUT" from=".J1" wireAwg="24awg">
        <assembly.cablebranch name="LEFT" to=".J2" length="120mm">
          <assembly.cablewire fromPin={1} toPin={1} />
          <assembly.cablewire fromPin={4} toPin={2} />
        </assembly.cablebranch>
        <assembly.cablebranch name="MIDDLE" to=".J3" length="120mm">
          <assembly.cablewire fromPin={2} toPin={1} />
          <assembly.cablewire fromPin={5} toPin={2} />
        </assembly.cablebranch>
        <assembly.cablebranch name="RIGHT" to=".J4" length="120mm">
          <assembly.cablewire fromPin={3} toPin={1} />
          <assembly.cablewire fromPin={6} toPin={2} />
        </assembly.cablebranch>
      </assembly.cable>
      <assembly.drawing.page size="iso_a4" anchorAlignment="bottom_left">
        <assembly.drawing.harnessview
          cableRef="FAN_OUT"
          centerX={148.5}
          centerY={140}
          width={230}
          height={120}
        />
        <assembly.drawing.wiringtable
          cableRef="FAN_OUT"
          paperX={10}
          paperY={70}
          anchorAlignment="top_left"
        />
      </assembly.drawing.page>
    </assembly.device>,
  )
  await circuit.renderUntilSettled()

  const before = structuredClone(circuit.db.cad_cable.list()[0]!)
  expect(before.from_connector_cableprinter_string).toBe("jst_ph_pins6")
  expect(
    circuit.db.cad_cable_branch
      .list()
      .map((branch) => [
        branch.to_connector_cableprinter_string,
        branch.nominal_length,
      ]),
  ).toEqual([
    ["jst_ph_pins2", 120],
    ["jst_ph_pins2", 120],
    ["jst_ph_pins2", 120],
  ])
  // Unnamed ends take the designators the harness view draws: A, then B, C, D.
  const [wiring] = circuit.db.drawing_table.list()
  expect(
    circuit.db.drawing_table_cell
      .list()
      .filter((cell) => cell.drawing_table_id === wiring!.drawing_table_id)
      .map((cell) => cell.text),
  ).toEqual([
    ...["A", "AWG", "TO", "PIN"],
    ...["1", "24", "B", "1"],
    ...["2", "24", "C", "1"],
    ...["3", "24", "D", "1"],
    ...["4", "24", "B", "2"],
    ...["5", "24", "C", "2"],
    ...["6", "24", "D", "2"],
  ])
  const bomNames = () =>
    circuit.db.cad_assembly_bom_item
      .list()
      .filter((item) => item.parent_cad_assembly_bom_item_id)
      .map((item) => [item.name, item.quantity])
  expect(bomNames()).toEqual([
    ["24 AWG wire, 120 mm", 6],
    ["JST PH housing, 6 position", 1],
    ["JST PH crimp contact", 12],
    ["JST PH housing, 2 position", 3],
  ])
  await expect(circuit).toMatchDrawingSnapshot(import.meta.path)

  const cable = circuit.selectOne(".FAN_OUT")
  if (!(cable instanceof AssemblyCable)) throw new Error("Missing cable")
  const middle = cable.children[1]
  if (!(middle instanceof AssemblyCableBranch))
    throw new Error("Missing branch")
  middle.setProps({ ...middle.props, length: "180mm", lengthTolerance: "5mm" })
  await circuit.renderUntilSettled()

  expect(circuit.db.cad_cable.list()).toHaveLength(1)
  expect(circuit.db.cad_cable.list()[0]!.cad_cable_id).toBe(before.cad_cable_id)
  expect(
    circuit.db.cad_cable_branch
      .list()
      .map((branch) => [branch.nominal_length, branch.length_tolerance]),
  ).toEqual([
    [120, undefined],
    [180, 5],
    [120, undefined],
  ])
  expect(circuit.db.cad_cable_wire.list()).toHaveLength(6)
  expect(
    circuit.db.cad_cable_wire
      .list()
      .every((wire) =>
        circuit.db.cad_cable_branch.get(wire.cad_cable_branch_id!),
      ),
  ).toBe(true)
  expect(bomNames()).toEqual([
    ["24 AWG wire, 120 mm", 4],
    ["24 AWG wire, 180 mm", 2],
    ["JST PH housing, 6 position", 1],
    ["JST PH crimp contact", 12],
    ["JST PH housing, 2 position", 3],
  ])
})
