import { expect, test } from "bun:test"
import { checkPcbComponentsMissingCourtyard } from "@tscircuit/checks"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("standalone via does not emit a pseudo pcb_component or trigger missing courtyard warning", async () => {
  const { circuit } = getTestFixture()

  circuit.add(
    <board width={10} height={10} layers={2} routingDisabled>
      <net name="GND" />
      <chip
        name="U1"
        pcbX={-2}
        pcbY={0}
        pinLabels={{ pin1: "GND" }}
        footprint={
          <footprint>
            <platedhole
              portHints={["1"]}
              holeDiameter={0.8}
              outerDiameter={1.4}
              shape="circle"
              pcbX={0}
              pcbY={0}
            />
            <courtyardcircle radius={1} pcbX={0} pcbY={0} />
          </footprint>
        }
      />
      <trace from=".U1 > .pin1" to="net.GND" />
      <via
        name="VGND"
        pcbX={0}
        pcbY={0}
        holeDiameter={0.3}
        outerDiameter={0.6}
        connectsTo="net.GND"
      />
    </board>,
  )

  await circuit.renderUntilSettled()

  const circuitJson = circuit.getCircuitJson()
  const viaPcbComponents = circuit.db.pcb_component
    .list()
    .filter((c) =>
      c.source_component_id?.startsWith("source_manually_placed_via"),
    )

  expect(viaPcbComponents).toHaveLength(0)
  expect(circuit.db.pcb_via.list()).toHaveLength(1)
  expect(circuit.db.pcb_via.list()[0]?.pcb_port_ids).toHaveLength(2)

  const courtyardWarnings = checkPcbComponentsMissingCourtyard(circuitJson)
  expect(courtyardWarnings).toHaveLength(0)
})
