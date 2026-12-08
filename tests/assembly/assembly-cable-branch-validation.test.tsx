import { expect, test } from "bun:test"
import { assembly } from "lib"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("branched cables reject ends, wires and lengths that cannot be built", async () => {
  const wire = (fromPin: number, toPin: number) => (
    <assembly.cablewire key={fromPin} fromPin={fromPin} toPin={toPin} />
  )
  const branch = (to: string, ...wires: [number, number][]) => (
    <assembly.cablebranch
      key={`${to}:${wires[0]?.[0]}`}
      to={to}
      toConnectorName={to.slice(1)}
    >
      {wires.map(([fromPin, toPin]) => wire(fromPin, toPin))}
    </assembly.cablebranch>
  )
  for (const [cable, error] of [
    [
      <assembly.cable name="Y" from=".J1">
        {branch(".J2", [1, 1])}
      </assembly.cable>,
      "needs at least two assembly.cablebranch children",
    ],
    [
      <assembly.cable name="Y" from=".J1">
        {branch(".J2", [1, 1])}
        {wire(4, 1)}
      </assembly.cable>,
      "mixes assembly.cablebranch with other children",
    ],
    [
      <assembly.cable name="Y" from=".J1" to=".J3">
        {branch(".J2", [1, 1])}
        {branch(".J3", [4, 1])}
      </assembly.cable>,
      "so to belongs on each branch, not on the cable",
    ],
    [
      <assembly.cable name="Y" from=".J1" length="100mm">
        {branch(".J2", [1, 1])}
        {branch(".J3", [4, 1])}
      </assembly.cable>,
      "so length belongs on each branch, not on the cable",
    ],
    [
      <assembly.cable name="Y" from=".J1">
        {branch(".J2", [1, 1])}
        {branch(".J3")}
      </assembly.cable>,
      'branch "J3" has no assembly.cablewire children',
    ],
    [
      <assembly.cable name="Y" from=".J1">
        {branch(".J2", [1, 1])}
        {branch(".J3", [1, 2])}
      </assembly.cable>,
      "lands two wires on fromPin=1 of its from connector",
    ],
    [
      <assembly.cable name="Y" from=".J1">
        {branch(".J2", [1, 4])}
        {branch(".J3", [4, 1])}
      </assembly.cable>,
      'uses toPin=4, but branch "J2" has 3 contacts',
    ],
    [
      <assembly.cable name="Y" from=".J1">
        {branch(".J2", [7, 1])}
        {branch(".J3", [4, 1])}
      </assembly.cable>,
      "uses fromPin=7, but its from connector has 6 contacts",
    ],
    [
      <assembly.cable name="Y" from=".J1">
        {branch(".J2", [1, 1])}
        {branch(".J2", [4, 2])}
      </assembly.cable>,
      "must end at an endpoint no other end of the cable uses",
    ],
    [
      <assembly.cable name="Y" from=".J1" breakoutDistance="80mm">
        <assembly.cablebranch to=".J2" toConnectorName="P2" length="80mm">
          {wire(1, 1)}
        </assembly.cablebranch>
        {branch(".J3", [4, 1])}
      </assembly.cable>,
      'branch "P2" length must be longer than the cable\'s breakoutDistance',
    ],
    [
      <assembly.cable name="Y" from=".J1" />,
      "needs a far end: set to= or add assembly.cablebranch children",
    ],
    [
      <assembly.cable name="Y" from=".J2" to=".J3" breakoutDistance="20mm" />,
      "breakoutDistance applies only to a cable with assembly.cablebranch children",
    ],
    [
      branch(".J2", [1, 1]),
      "assembly.cablebranch must belong to an assembly.cable",
    ],
  ] as const) {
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
        {cable}
      </assembly.device>,
    )
    await expect(circuit.renderUntilSettled()).rejects.toThrow(error)
    expect(circuit.db.cad_cable.list()).toHaveLength(0)
    expect(circuit.db.cad_cable_branch.list()).toHaveLength(0)
    expect(circuit.db.cad_cable_wire.list()).toHaveLength(0)
  }
})
