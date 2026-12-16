import { expect, test } from "bun:test"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("renders 1x3 rotary switch with through-hole footprint and MP mounting pin on PCB and schematic", async () => {
  const { circuit } = getTestFixture()

  circuit.add(
    <board width="24mm" height="20mm" routingDisabled>
      <rotaryswitch
        name="SW1"
        poles={1}
        positions={3}
        pcbX={0}
        pcbY={0}
        footprint={
          <footprint>
            <platedhole
              portHints={["pin1"]}
              pcbX="4mm"
              pcbY="3mm"
              outerDiameter="1.8mm"
              holeDiameter="1mm"
              shape="circle"
            />
            <platedhole
              portHints={["pin2"]}
              pcbX="4mm"
              pcbY="0mm"
              outerDiameter="1.8mm"
              holeDiameter="1mm"
              shape="circle"
            />
            <platedhole
              portHints={["pin3"]}
              pcbX="4mm"
              pcbY="-3mm"
              outerDiameter="1.8mm"
              holeDiameter="1mm"
              shape="circle"
            />
            <platedhole
              portHints={["pin4"]}
              pcbX="-4mm"
              pcbY="0mm"
              outerDiameter="1.8mm"
              holeDiameter="1mm"
              shape="circle"
            />
            <platedhole
              portHints={["MP"]}
              pcbX="-4mm"
              pcbY="-4mm"
              outerDiameter="2.8mm"
              holeDiameter="1.6mm"
              shape="circle"
            />
          </footprint>
        }
        noConnect={["pos2", "pos3", "MP"]}
        connections={{
          common: "net.AUDIO_IN",
          pos1: "net.TAP_1",
        }}
      />
      <pcbnotetext text="SW1 1x3 + MP" pcbX={0} pcbY={7} fontSize="1.2mm" />
    </board>,
  )

  await circuit.renderUntilSettled()

  const sourceComponent = circuit.db.source_component.getWhere({ name: "SW1" })!
  const sourcePorts = circuit.db.source_port.list({
    source_component_id: sourceComponent.source_component_id,
  })
  expect(sourcePorts).toHaveLength(5)

  const mountPort = sourcePorts.find((port) =>
    port.port_hints?.some((hint) => hint.toUpperCase() === "MP"),
  )
  expect(mountPort).toBeDefined()
  expect(mountPort?.pin_number).toBeUndefined()

  expect(circuit.db.pcb_plated_hole.list()).toHaveLength(5)
  expect(circuit.db.pcb_port.list()).toHaveLength(5)
  expect(circuit.db.schematic_port.list()).toHaveLength(5)

  await expect(circuit).toMatchPcbSnapshot(import.meta.path)
  await expect(circuit).toMatchSchematicSnapshot(import.meta.path)
})
