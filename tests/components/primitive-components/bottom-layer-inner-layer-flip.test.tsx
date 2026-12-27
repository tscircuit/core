import { expect, test } from "bun:test"
import type { CircuitJson, PcbSmtPadRect, PcbTrace, PcbVia } from "circuit-json"
import { Footprint } from "lib/components/primitive-components/Footprint"
import { PcbVia as PcbViaComponent } from "lib/components/primitive-components/PcbVia"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("4-layer bottom-layer footprints mirror inner copper layers for PcbVia, Via, and SmtPad", () => {
  const { circuit } = getTestFixture()
  const footprint = new Footprint({})
  footprint.add(
    new PcbViaComponent({
      pcbX: -2,
      layers: ["top", "inner1", "inner2", "bottom"],
    }),
  )
  footprint.add(
    new PcbViaComponent({
      pcbX: 0,
      fromLayer: "top",
      toLayer: "inner1",
    }),
  )

  circuit.add(
    <board width={20} height={20} layers={4}>
      <chip name="U1" layer="bottom" footprint={footprint as any} />
      <chip
        name="U2"
        layer="bottom"
        footprint={
          <footprint>
            <via fromLayer="top" toLayer="inner1" pcbX={2} />
            <smtpad
              shape="rect"
              width="1mm"
              height="1mm"
              layer="inner1"
              pcbX={4}
              portHints={["pin1"]}
            />
          </footprint>
        }
      />
    </board>,
  )

  circuit.render()

  const vias = circuit.db.pcb_via.list() as PcbVia[]
  expect(vias).toHaveLength(3)

  const throughPcbVia = vias.find((v) => Math.abs(v.x - 2) < 0.01)!
  expect(throughPcbVia.layers).toEqual(["bottom", "inner2", "inner1", "top"])

  const blindPcbVia = vias.find((v) => Math.abs(v.x - 0) < 0.01)!
  expect(blindPcbVia.layers).toEqual(["bottom", "inner2"])
  expect(blindPcbVia.from_layer).toBe("bottom")
  expect(blindPcbVia.to_layer).toBe("inner2")

  const blindVia = vias.find((v) => Math.abs(v.x - -2) < 0.01)!
  expect(blindVia.layers).toEqual(["bottom", "inner2"])
  expect(blindVia.from_layer).toBe("bottom")
  expect(blindVia.to_layer).toBe("inner2")

  const pads = circuit.db.pcb_smtpad.list() as PcbSmtPadRect[]
  expect(pads).toHaveLength(1)
  expect(pads[0].layer).toBe("inner2")
})

test("6-layer bottom-layer footprints mirror inner1->inner4 and inner2->inner3", () => {
  const { circuit } = getTestFixture()

  circuit.add(
    <board width={20} height={20} layers={6}>
      <chip
        name="U1"
        layer="bottom"
        footprint={
          <footprint>
            <via fromLayer="top" toLayer="inner1" pcbX={-2} />
            <via fromLayer="inner1" toLayer="inner2" pcbX={0} />
            <smtpad
              shape="rect"
              width="1mm"
              height="1mm"
              layer="inner1"
              pcbX={2}
              portHints={["pin1"]}
            />
            <smtpad
              shape="rect"
              width="1mm"
              height="1mm"
              layer="inner2"
              pcbX={4}
              portHints={["pin2"]}
            />
          </footprint>
        }
      />
    </board>,
  )

  circuit.render()

  const vias = circuit.db.pcb_via.list() as PcbVia[]
  expect(vias).toHaveLength(2)

  const blindVia = vias.find((v) => Math.abs(v.x - 2) < 0.01)!
  expect(blindVia.layers).toEqual(["bottom", "inner4"])
  expect(blindVia.from_layer).toBe("bottom")
  expect(blindVia.to_layer).toBe("inner4")

  const buriedVia = vias.find((v) => Math.abs(v.x - 0) < 0.01)!
  expect(buriedVia.layers).toEqual(["inner4", "inner3"])
  expect(buriedVia.from_layer).toBe("inner4")
  expect(buriedVia.to_layer).toBe("inner3")

  const pads = circuit.db.pcb_smtpad.list() as PcbSmtPadRect[]
  expect(pads).toHaveLength(2)
  expect(pads.find((p) => p.port_hints?.includes("pin1"))?.layer).toBe("inner4")
  expect(pads.find((p) => p.port_hints?.includes("pin2"))?.layer).toBe("inner3")
})

test("bottom-layer inflated trace via without pcb_via record is not double-flipped", async () => {
  const { circuit: sourceCircuit } = getTestFixture()

  sourceCircuit.add(
    <board width="12mm" height="8mm" layers={4}>
      <resistor
        name="R1"
        resistance="1k"
        footprint="0402"
        pcbX="-3mm"
        pcbY="0mm"
      />
      <resistor
        name="R2"
        resistance="1k"
        footprint="0402"
        pcbX="3mm"
        pcbY="0mm"
      />
      <trace
        from=".R1 > .pin1"
        to=".R2 > .pin1"
        pcbPath={[
          { x: 0, y: 0, via: true, fromLayer: "top", toLayer: "inner1" },
        ]}
      />
    </board>,
  )

  await sourceCircuit.renderUntilSettled()

  const circuitJsonWithoutPcbVia = sourceCircuit
    .getCircuitJson()
    .filter((elm) => elm.type !== "pcb_via") as CircuitJson

  const { circuit: targetCircuit } = getTestFixture()
  targetCircuit.add(
    <board width="20mm" height="20mm" layers={4}>
      <subcircuit
        name="Inflated"
        layer="bottom"
        circuitJson={circuitJsonWithoutPcbVia}
      />
    </board>,
  )

  await targetCircuit.renderUntilSettled()

  const targetTraces = targetCircuit.db.pcb_trace.list() as PcbTrace[]
  const targetVias = targetCircuit.db.pcb_via.list() as PcbVia[]
  const routeVia = targetTraces[0].route.find(
    (point) => point.route_type === "via",
  )!
  expect(routeVia.route_type).toBe("via")
  if (routeVia.route_type === "via") {
    expect(routeVia.from_layer).toBe("bottom")
    expect(routeVia.to_layer).toBe("inner2")
  }
  expect(targetVias).toHaveLength(1)
  expect(targetVias[0].from_layer).toBe("bottom")
  expect(targetVias[0].to_layer).toBe("inner2")
  expect(targetVias[0].layers).toEqual(["bottom", "inner2"])
})
