import { expect, test } from "bun:test"
import { Fragment } from "react"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("bus_lanes routes surface SMD pads to a through-hole header on the same surface with zero vias", async () => {
  for (const surface of ["bottom", "top"] as const) {
    for (const withSkew of [true, false]) {
      const { circuit } = getTestFixture()
      circuit.schematicDisabled = true

      circuit.add(
        <board width="16mm" height="10mm">
          <resistor
            name="R1"
            resistance="1k"
            footprint="0402"
            layer={surface}
            pcbX={-4}
            pcbY={-1.27}
          />
          <resistor
            name="R2"
            resistance="1k"
            footprint="0402"
            layer={surface}
            pcbX={-4}
            pcbY={1.27}
          />
          <pinheader
            name="J1"
            pinCount={2}
            pitch="2.54mm"
            pcbX={4}
            pcbY={0}
            pcbRotation={90}
          />
          <trace name="DATA0" from=".R1 > .pin2" to=".J1 > .pin1" />
          <trace name="DATA1" from=".R2 > .pin2" to=".J1 > .pin2" />
          <autoroutingphase
            name="LANES"
            phaseIndex={0}
            autorouter="bus_lanes"
            connections={["R1.pin2", "R2.pin2"]}
          />
          <bus
            name="DATA"
            connections={["DATA0", "DATA1"]}
            {...(withSkew ? { maxLengthSkew: "0.1mm" } : {})}
            pcbTraceWidth="0.15mm"
          />
        </board>,
      )

      await circuit.renderUntilSettled()

      const json = circuit.getCircuitJson()
      expect(json.filter((e) => e.type.includes("error"))).toEqual([])
      expect(circuit.db.pcb_via.list()).toHaveLength(0)

      const pcbTraces = circuit.db.pcb_trace.list()
      expect(pcbTraces).toHaveLength(2)
      for (const trace of pcbTraces) {
        for (const seg of trace.route) {
          expect(seg.route_type).toBe("wire")
          if (seg.route_type === "wire") {
            expect(seg.layer).toBe(surface)
          }
        }
      }
    }
  }
})

test("bus_lanes routing a top SMD bus on bottom into a through-hole header does not add extra vias at the header", async () => {
  const { circuit } = getTestFixture()
  circuit.schematicDisabled = true

  const pinNumbers = [1, 2, 3, 4, 5, 6, 7, 8]

  circuit.add(
    <board width="30mm" height="26mm">
      <chip name="U1" footprint="soic16" pcbX={-7} pcbY={0} />
      <pinheader
        name="J1"
        pinCount={8}
        pitch="2.54mm"
        pcbX={8}
        pcbY={0}
        pcbRotation={90}
      />
      {pinNumbers.map((pin) => (
        <Fragment key={`pin-${pin}`}>
          <trace
            name={`D${pin}`}
            from={`.U1 > .pin${pin}`}
            to={`.J1 > .pin${pin}`}
          />
        </Fragment>
      ))}
      <autoroutingphase
        name="DATA_BUS"
        phaseIndex={0}
        autorouter="bus_lanes"
        connections={pinNumbers.map((pin) => `D${pin}`)}
      />
      <bus
        name="DATA"
        preferredLayer="bottom"
        connections={pinNumbers.map((pin) => `D${pin}`)}
        maxLengthSkew="0.2mm"
        pcbTraceWidth="0.15mm"
      />
    </board>,
  )

  await circuit.renderUntilSettled()

  const json = circuit.getCircuitJson()
  expect(json.filter((e) => e.type.includes("error"))).toEqual([])

  const vias = circuit.db.pcb_via.list()
  expect(vias).toHaveLength(8)
  for (const via of vias) {
    expect(via.x).toBeLessThan(2)
  }
})
