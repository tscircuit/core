import { expect, test } from "bun:test"
import { RootCircuit } from "lib/index"

test("replaying saved autoroutingphase routes with vias does not add duplicate points", async () => {
  const w = (x: number, layer: "top" | "bottom") => ({
    route_type: "wire" as const,
    x,
    y: 0,
    width: 0.15,
    layer,
  })
  const via = (
    x: number,
    from_layer: "top" | "bottom",
    to_layer: "top" | "bottom",
  ) => ({ route_type: "via" as const, x, y: 0, from_layer, to_layer })

  let paths: any[] = [
    {
      connection: ".R1 > port.pin2",
      route: [
        w(-2.175, "top"),
        w(-1, "top"),
        via(-1, "top", "bottom"),
        w(-1, "bottom"),
        w(1, "bottom"),
        via(1, "bottom", "top"),
        w(1, "top"),
        w(2.175, "top"),
      ],
    },
  ]

  const initialRoute = JSON.stringify(paths[0].route)
  const lengths: number[] = []
  const savedLengths: number[] = []

  for (let cycle = 1; cycle <= 3; cycle++) {
    const circuit = new RootCircuit()
    circuit.on("autorouting:end", (e) => {
      if (e.pcbTracePaths) paths = e.pcbTracePaths
    })
    circuit.add(
      <board width={12} height={8} autorouter="auto_local">
        <autoroutingphase phaseIndex={0} pcbTracePaths={paths} />
        <resistor name="R1" resistance="1k" footprint="0603" pcbX={-3} />
        <resistor name="R2" resistance="1k" footprint="0603" pcbX={3} />
        <trace from="R1.pin2" to="R2.pin1" routingPhaseIndex={0} />
      </board>,
    )
    await circuit.renderUntilSettled()
    const route = circuit.db.pcb_trace.list()[0]!.route
    lengths.push(route.length)
    savedLengths.push(paths[0].route.length)
    console.log(
      `cycle ${cycle}: pcb_trace has ${route.length} points; next saved path has ${paths[0].route.length}; vias=${circuit.db.pcb_via.list().length}`,
    )
    expect(circuit.db.pcb_autorouting_error.list()).toEqual([])
    expect(circuit.db.pcb_trace_error.list()).toEqual([])
    expect(circuit.db.pcb_via.list()).toHaveLength(2)
  }

  expect(lengths).toEqual([8, 8, 8])
  expect(savedLengths).toEqual([8, 8, 8])
  expect(JSON.stringify(paths[0].route)).toBe(initialRoute)
})
