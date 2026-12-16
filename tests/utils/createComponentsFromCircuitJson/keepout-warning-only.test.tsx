import { expect, test } from "bun:test"
import type { PCBKeepout } from "circuit-json"
import { Keepout } from "lib/components/primitive-components/Keepout"
import { createComponentsFromCircuitJson } from "lib/utils/createComponentsFromCircuitJson"
import { getObstaclesFromCircuitJson } from "lib/utils/obstacles/getObstaclesFromCircuitJson"

test("imported keepouts preserve advisory behavior, permissions, and layers for both shapes", () => {
  const keepouts: PCBKeepout[] = [true, false, undefined].flatMap(
    (warning_only, i) => [
      Object.assign(
        {
          type: "pcb_keepout" as const,
          pcb_keepout_id: `rect_${i}`,
          shape: "rect" as const,
          center: { x: i * 5, y: 0 },
          width: 2,
          height: 3,
          layers: ["bottom" as const],
          warning_only,
          allow_traces: warning_only,
          allow_placements: warning_only,
        },
        warning_only !== undefined ? { allow_copper_pour: warning_only } : {},
      ),
      Object.assign(
        {
          type: "pcb_keepout" as const,
          pcb_keepout_id: `circle_${i}`,
          shape: "circle" as const,
          center: { x: i * 5, y: 5 },
          radius: 1,
          layers: ["top" as const, "bottom" as const],
          warning_only,
          allow_traces: warning_only,
          allow_placements: warning_only,
        },
        warning_only !== undefined ? { allow_copper_pour: warning_only } : {},
      ),
    ],
  )
  const components = createComponentsFromCircuitJson(
    { componentName: "keepouts", componentRotation: "0", pinLabels: {} },
    keepouts,
  )
  expect(components).toHaveLength(keepouts.length)
  for (const [i, component] of components.entries()) {
    expect(component).toBeInstanceOf(Keepout)
    const props = (component as Keepout)._parsedProps
    expect(props.warningOnly).toBe(keepouts[i].warning_only)
    expect(props.allowTraces).toBe(keepouts[i].allow_traces)
    expect(props.allowPlacements).toBe(keepouts[i].allow_placements)
    expect(props.allowCopperPour).toBe(
      Reflect.get(keepouts[i], "allow_copper_pour"),
    )
    expect(keepouts[i].layers).toEqual(props.layers!)
  }
  expect(getObstaclesFromCircuitJson(keepouts)).toHaveLength(4)
})
