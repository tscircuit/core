# Bottom diode pin-1 frame reaches the wrong pad in fabrication CSV

This synthetic two-pad design has pin 1/cathode connected to **VM** and pin 2/anode to **GND**. Both placements have an authored PCB rotation of 180 degrees. The controlled supplier footprint has pin 1 on the left at zero degrees (`topside_left`), matching the authored footprint. No vendor account, model, network request, or order is involved.

| Repro #6258 | This repair |
| --- | --- |
| ![Before: bottom CSV stripe targets pin 2/GND](https://raw.githubusercontent.com/tscircuit/core/repro/bottom-diode-cathode-fabrication/tests/repros/__snapshots__/repro-bottom-diode-pin1-fabrication-pcb.snap.svg) | ![After: bottom CSV stripe targets pin 1/VM](../../../tests/repros/__snapshots__/repro-bottom-diode-pin1-fabrication-pcb.snap.svg) |

The CSV-driven 3D snapshot uses an original two-cuboid OBJ body and white cathode stripe, with VM/GND labels on the PCB. It is a controlled assembly preview, not a vendor model or factory-zero verification.

| Exported pose before (bottom, 0 degrees) | Exported pose after (bottom, 180 degrees) |
| --- | --- |
| ![Before: cathode stripe on pin 2/GND](https://raw.githubusercontent.com/tscircuit/core/repro/bottom-diode-cathode-fabrication/tests/repros/__snapshots__/repro-bottom-diode-pin1-fabrication-csv-assembly-simple-3d.snap.png) | ![After: cathode stripe on pin 1/VM](https://raw.githubusercontent.com/tscircuit/core/fix/bottom-diode-cathode-fabrication/tests/repros/__snapshots__/repro-bottom-diode-pin1-fabrication-csv-assembly-simple-3d.snap.png) |

The red outline marks where the CSV's cathode stripe lands under this declared supplier zero. The thin silkscreen line marks the intended cathode. The drawing uses **board-world coordinates in mm**, +X right and +Y up, looking from above; a bottom-side display mirrors X. At 0/180 degrees the two possible supplier angle directions agree, so this repro does not depend on a 90-degree supplier-angle convention.

## Exact fabrication entry point

The test calls `convertCircuitJsonToPickAndPlaceCsv(circuitJson, { supplier: "jlcpcb", requireSupplierRotation: true })`, the same API/options as the published fabrication preparation helper. It verifies there are no Circuit JSON errors before export. The pinned dependency is `circuit-json-to-pnp-csv@0.0.20` with `@tscircuit/circuit-json-util@0.0.135`.

The faulty output on the repro branch is preserved in [actual.csv](actual.csv):

```csv
Designator,Mid X,Mid Y,Layer,Rotation
D_TOP,-8.000,0.000,top,180
D_VM_TVS,8.000,0.000,bottom,0
```

The repaired output is asserted by the test's inline snapshot and recorded in [expected.csv](expected.csv); only `D_VM_TVS`'s rotation becomes `180`. The top control remains `180`.

## Cause and repair attribution

Core places bottom pads with an X reflection (`flipY()` from transformation-matrix), inside the board rotation. `getUnrotatedLocalPcbElements` instead reflects Y before undoing rotation. At bottom/180 this changes the recovered frame from `topside_left` to `bottomside_right`; the CSV exporter consumes that incorrect frame and adds an erroneous 180-degree offset.

This successor carries the targeted transform fix from **imrishabh18's [Core #5461](https://github.com/tscircuit/core/pull/5461)**, commit `ec9f045e3bc0942749f10d059844e0bdec75adc8`. The inverse placement transform is retained from that repair; the point mapping uses library functions directly, and the coordinate contract is explicit. Its original repro #5827 is closed, and #5461 belongs to another contributor, so this draft is stacked on the current visual repro [#6258](https://github.com/tscircuit/core/pull/6258). The original PR, commits, and review history remain intact.

## Validation

```sh
bun install
bun test tests/repros/repro-bottom-diode-pin1-fabrication.test.tsx tests/components/normal-components/part-orientation-quarter-turns.test.tsx
```

The fabrication test now asserts `bottom,180`, and its generated snapshot marks the CSV cathode landing at pin 1/VM. Permanent SOT-23 and diode controls cover 0/90/180/270 degrees on both layers (16 placements). The quarter-turn regression fails on the repro branch's source and passes with this repair. The fabrication, quarter-turn, orientation/cache, and diode-polarity suites pass 7 tests / 52 assertions.

A local quarter-turn audit tested the two-pad diode and a rectangular four-pad control with unique pin numbering on top and bottom (16 placements at 0/90/180/270). Current Core recovered 12/16 canonical frames correctly; #5461 recovered 16/16. Emitted pad geometry and CSV placement coordinates were identical before/after. The four failures are variants of this same inverse-transform defect.

Supplier-specific bottom-angle conversion and independent factory offsets are separate from this Core fix and are already covered by open [circuit-json-util #341](https://github.com/tscircuit/circuit-json-util/pull/341) and its linked exporter/CLI stack. This repro proves the 180-degree frame error, without claiming that the Core repair alone verifies every supplier assembly convention.

No live vendor upload or assembled hardware was tested. Factory offsets for real parts, the exact historical uploaded CSV, and current vendor preview behavior were not verified here.
