import { expect, test } from "bun:test"
import { checkPcbComponentsMissingCourtyard } from "@tscircuit/checks"
import { Circuit } from "lib"
import React from "react"

test("repro #3902: standalone via omits pseudo pcb_component and courtyard warning while keeping footprint via ownership", async () => {
  const circuit = new Circuit()

  circuit.add(
    <board width={12} height={12} layers={2} routingDisabled>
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
            <via
              pcbX={0}
              pcbY={2}
              holeDiameter={0.3}
              outerDiameter={0.6}
              connectsTo="net.GND"
            />
            <courtyardrect pcbX={0} pcbY={1} width={3} height={4} />
          </footprint>
        }
      />
      <via
        name="VGND"
        pcbX={2}
        pcbY={0}
        holeDiameter={0.3}
        outerDiameter={0.6}
        connectsTo="net.GND"
      />
    </board>,
  )

  await circuit.renderUntilSettled()
  const circuitJson = circuit.getCircuitJson()

  const pcbComponents = circuitJson.filter((el) => el.type === "pcb_component")
  expect(
    pcbComponents.some((comp) =>
      comp.source_component_id?.startsWith("source_manually_placed_via"),
    ),
  ).toBe(false)
  expect(pcbComponents).toHaveLength(1)

  expect(checkPcbComponentsMissingCourtyard(circuitJson)).toEqual([])

  const pcbVias = circuitJson.filter((el) => el.type === "pcb_via")
  expect(pcbVias).toHaveLength(2)

  const standaloneVia = pcbVias.find((via) => via.x === 2 && via.y === 0)
  expect(standaloneVia).toBeDefined()
  expect(standaloneVia!.pcb_port_ids?.length).toBeGreaterThan(0)

  const standaloneViaPorts = circuitJson.filter(
    (el) =>
      el.type === "pcb_port" &&
      standaloneVia!.pcb_port_ids?.includes(el.pcb_port_id),
  )
  expect(standaloneViaPorts.length).toBeGreaterThan(0)
  for (const viaPort of standaloneViaPorts) {
    if (viaPort.type === "pcb_port") {
      expect(viaPort.pcb_component_id).toBeUndefined()
    }
  }
})
