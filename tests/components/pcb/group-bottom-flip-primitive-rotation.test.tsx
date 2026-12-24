import { expect, test } from "bun:test"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

// A bottom-side group must mirror rotated pads, paste, plated holes and
// courtyards exactly like flipping each member by hand. Angles that are not a
// multiple of 90° expose a wrong reflection (the pad would be turned 90° off).
const Members = ({ s, flip }: { s: string; flip: boolean }) => {
  const m = (x: number) => (flip ? -x : x)
  const r = (a: number) => (flip ? -a : a)
  const side = flip ? ({ layer: "bottom" } as const) : {}
  return (
    <>
      <resistor
        name={`R${s}`}
        resistance="1k"
        footprint="0402"
        pcbX={m(-4)}
        pcbY={-3}
        pcbRotation={r(45)}
        {...side}
      />
      <chip
        name={`U${s}`}
        footprint="soic8"
        pcbX={m(3)}
        pcbY={3}
        pcbRotation={r(30)}
        {...side}
      />
      <pinheader
        name={`J${s}`}
        pinCount={3}
        footprint="pinrow3"
        pcbX={m(4)}
        pcbY={-4}
        pcbRotation={r(60)}
        {...side}
      />
      <chip
        name={`P${s}`}
        pcbX={m(-3)}
        pcbY={4}
        pcbRotation={r(30)}
        {...side}
        footprint={
          <footprint>
            <platedhole
              portHints={["1"]}
              shape="pill"
              outerWidth={2}
              outerHeight={1}
              holeWidth={1.4}
              holeHeight={0.6}
              pcbX={0}
              pcbY={0}
            />
          </footprint>
        }
      />
    </>
  )
}

test("bottom-side group rotates pads, paste, holes and courtyards like an explicit flip", () => {
  const { circuit } = getTestFixture()
  circuit.add(
    <board width="60mm" height="30mm" routingDisabled>
      <group layer="bottom" pcbX={-14}>
        <Members s="G" flip={false} />
      </group>
      <group pcbX={14}>
        <Members s="E" flip={true} />
      </group>
    </board>,
  )
  circuit.render()

  const cj = circuit.getCircuitJson() as any[]
  const nameOf = (pcbComponentId: string) => {
    const pcb = cj.find(
      (e) =>
        e.type === "pcb_component" && e.pcb_component_id === pcbComponentId,
    )
    return cj.find(
      (e) =>
        e.type === "source_component" &&
        e.source_component_id === pcb?.source_component_id,
    )?.name as string
  }
  const norm = (a: number | undefined) =>
    a === undefined ? undefined : ((Math.round(a) % 360) + 360) % 360
  const summarize = (suffix: string) =>
    cj
      .filter(
        (e) =>
          [
            "pcb_smtpad",
            "pcb_solder_paste",
            "pcb_plated_hole",
            "pcb_courtyard_rect",
          ].includes(e.type) && nameOf(e.pcb_component_id)?.endsWith(suffix),
      )
      .map((e) => ({
        type: e.type,
        component: nameOf(e.pcb_component_id).slice(0, -1),
        shape: e.shape,
        layer: e.layer,
        layers: e.layers,
        width: e.width ?? e.outer_width,
        height: e.height ?? e.outer_height,
        rotation: norm(e.ccw_rotation ?? e.rotation ?? e.hole_ccw_rotation),
      }))

  const grouped = summarize("G")
  const explicit = summarize("E")
  expect(grouped.length).toBeGreaterThan(20)
  expect(grouped).toEqual(explicit)
})
