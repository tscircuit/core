import { describe, expect, test } from "bun:test"
import type { CircuitJsonUtilObjects } from "@tscircuit/circuit-json-util"
import type { PcbBend, SourcePort } from "circuit-json"
import { pcbViasSharePhysicalHole } from "lib/utils/autorouting/compare-pcb-vias"
import {
  srjPointsHaveSamePointId,
  srjPointsReferToSameEndpoint,
} from "lib/utils/autorouting/compare-srj-points"
import { getDescendantSubcircuitIds } from "lib/utils/autorouting/getAncestorSubcircuitIds"
import { getReadablePcbFoldIssueMessage } from "lib/utils/cad/get-readable-pcb-fold-issue-message"
import { getNetNameFromSourcePorts } from "lib/utils/schematic/getSourcePortNetLabelText"

describe("getDescendantSubcircuitIds", () => {
  test("guards cycles and avoids duplicate descendant subcircuit IDs", () => {
    const fakeDb = {
      source_group: {
        list: () => [
          { subcircuit_id: "sub_a", parent_subcircuit_id: "root" },
          { subcircuit_id: "sub_b", parent_subcircuit_id: "sub_a" },
          { subcircuit_id: "sub_a", parent_subcircuit_id: "sub_b" },
          { subcircuit_id: "root", parent_subcircuit_id: "sub_b" },
        ],
      },
    } as unknown as CircuitJsonUtilObjects

    expect(getDescendantSubcircuitIds(fakeDb, "root")).toEqual([
      "sub_a",
      "sub_b",
    ])
  })
})

describe("pcbViasSharePhysicalHole", () => {
  test("deduplicates repeated via layers when comparing physical holes", () => {
    expect(
      pcbViasSharePhysicalHole(
        {
          x: 1,
          y: 2,
          hole_diameter: 0.3,
          outer_diameter: 0.6,
          layers: ["top", "top", "bottom"],
          subcircuit_id: "s1",
          subcircuit_connectivity_map_key: "net1",
        },
        {
          x: 1,
          y: 2,
          hole_diameter: 0.3,
          outer_diameter: 0.6,
          layers: ["bottom", "top"],
          subcircuit_id: "s1",
          subcircuit_connectivity_map_key: "net1",
        },
      ),
    ).toBe(true)
  })
})

describe("compare-srj-points", () => {
  test("does not treat empty pointId strings as matching endpoint identities", () => {
    const a = { x: 0, y: 0, layer: "top", pointId: "" }
    const b = { x: 10, y: 10, layer: "top", pointId: "" }
    expect(srjPointsHaveSamePointId(a, b)).toBe(false)
    expect(srjPointsReferToSameEndpoint(a, b)).toBe(false)
  })
})

describe("getReadablePcbFoldIssueMessage", () => {
  test("falls back to unnamed bend when bend.name is blank or whitespace-only", () => {
    expect(
      getReadablePcbFoldIssueMessage(
        {
          code: "invalid_bend_geometry",
          bendId: "bend_1",
          message: "raw",
        },
        [
          {
            type: "pcb_bend",
            pcb_bend_id: "bend_1",
            name: "   ",
          } as unknown as PcbBend,
        ],
      ),
    ).toBe("Invalid bend geometry unnamed bend")
  })
})

describe("getNetNameFromSourcePorts", () => {
  test("breaks ties alphanumerically when both ports omit pin_number instead of returning NaN from Infinity - Infinity", () => {
    const ports: SourcePort[] = [
      {
        type: "source_port",
        source_port_id: "p_tx",
        source_component_id: "c_u1",
        name: "TX",
      },
      {
        type: "source_port",
        source_port_id: "p_rx",
        source_component_id: "c_u1",
        name: "RX",
      },
    ]
    const fakeDb = {
      source_port: {
        get: (id: string) => ports.find((p) => p.source_port_id === id),
        list: () => ports,
      },
      source_component: {
        get: (id: string) =>
          id === "c_u1" ? { source_component_id: "c_u1", name: "U1" } : null,
      },
      source_group: {
        list: () => [],
      },
    } as unknown as CircuitJsonUtilObjects

    expect(getNetNameFromSourcePorts(fakeDb, ["p_tx", "p_rx"])).toBe("U1_RX")
  })
})
