import { expect, test } from "bun:test"
import { readFileSync } from "node:fs"
import { any_circuit_element } from "circuit-json"
import { KicadFootprintToCircuitJsonConverter } from "kicad-to-circuit-json"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test.failing(
  "chamfered and custom KiCad pads on F.Paste keep their stencil apertures",
  async () => {
    const converter = new KicadFootprintToCircuitJsonConverter()
    converter.addFile(
      "Polygon_Pad_Paste.kicad_mod",
      readFileSync(
        new URL(
          "./assets/kicad-polygon-pad-paste/Polygon_Pad_Paste.kicad_mod",
          import.meta.url,
        ),
        "utf8",
      ),
    )
    converter.runUntilFinished()
    const input = any_circuit_element.array().parse(converter.getOutput())
    // The converter emits a paste record for the plain roundrect pad only.
    expect(
      input
        .filter((element) => element.type === "pcb_smtpad")
        .map((pad) => pad.shape),
    ).toEqual(["rect", "polygon", "polygon"])
    expect(
      input.filter((element) => element.type === "pcb_solder_paste"),
    ).toHaveLength(1)

    const { circuit } = getTestFixture({
      platform: {
        footprintLibraryMap: {
          kicad: async () => ({ footprintCircuitJson: input }),
        },
      },
    })
    circuit.add(
      <board width={10} height={10} schematicDisabled>
        <chip name="U1" footprint="kicad:Test/Polygon_Pad_Paste" />
      </board>,
    )
    await circuit.renderUntilSettled()

    const pads = circuit.db.pcb_smtpad.list()
    const pastes = circuit.db.pcb_solder_paste.list()
    expect(pads).toHaveLength(3)
    // Every copper pad on F.Paste needs a stencil aperture.
    expect(
      pads.map(
        (pad) =>
          pastes.filter((paste) => paste.pcb_smtpad_id === pad.pcb_smtpad_id)
            .length,
      ),
    ).toEqual([1, 1, 1])
  },
)
