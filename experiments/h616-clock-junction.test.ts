import { expect, test } from "bun:test"
import { readFileSync } from "node:fs"
import { gunzipSync } from "node:zlib"
import { ConnectivityMap } from "circuit-json-to-connectivity-map"
import { getSvgFromGraphicsObject } from "graphics-debug"
import { TraceSimplificationSolver } from "../../index"

test("H616 clock branches preserve the already matched immutable path", () => {
  const { nets, netByConnectionName, terminalLayerIndicesByPcbPortId, ...input } =
    JSON.parse(gunzipSync(readFileSync(new URL("../fixtures/h616-simplification-input.json.gz", import.meta.url))).toString())
  const solver = new TraceSimplificationSolver({
    ...input,
    connMap: new ConnectivityMap(nets),
    netByConnectionName: new Map(netByConnectionName),
    terminalLayerIndicesByPcbPortId: new Map(),
  })
  solver.solve()
  expect(solver.solved).toBe(true)
  const graphics = solver.visualize()
  graphics.title = "H616 clock branches beside immutable matched copper"
  expect(getSvgFromGraphicsObject(graphics, {
    backgroundColor: "white",
    svgWidth: 1000,
    svgHeight: 900,
  })).toMatchSvgSnapshot(import.meta.path)
})
