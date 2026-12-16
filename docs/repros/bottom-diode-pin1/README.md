# Bottom diode pin-1 frame reaches the wrong pad in fabrication CSV

This synthetic two-pad design has pin 1/cathode connected to **VM** and pin 2/anode to **GND**. Both placements have an authored PCB rotation of 180 degrees. The controlled supplier footprint has pin 1 on the left at zero degrees (`topside_left`), matching the authored footprint. No vendor account, model, network request, or order is involved.

| Current Core | Existing Core repair applied locally |
| --- | --- |
| ![Actual: bottom CSV stripe targets pin 2/GND](../../../tests/repros/__snapshots__/repro-bottom-diode-pin1-fabrication-pcb.snap.svg) | ![Expected: bottom CSV stripe targets pin 1/VM](expected-pcb.svg) |

The red outline marks where the CSV's cathode stripe lands under this declared supplier zero. The thin silkscreen line marks the intended cathode. The drawing uses **board-world coordinates in mm**, +X right and +Y up, looking from above; a bottom-side display mirrors X. At 0/180 degrees the two possible supplier angle directions agree, so this repro does not depend on a 90-degree supplier-angle convention.

## Exact fabrication entry point

The test calls `convertCircuitJsonToPickAndPlaceCsv(circuitJson, { supplier: "jlcpcb", requireSupplierRotation: true })`, the same API/options as the published fabrication preparation helper. It verifies there are no Circuit JSON errors before export. The pinned dependency is `circuit-json-to-pnp-csv@0.0.20` with `@tscircuit/circuit-json-util@0.0.135`.

The current emitted CSV is recorded in [actual.csv](actual.csv) and the test's inline snapshot:

```csv
Designator,Mid X,Mid Y,Layer,Rotation
D_TOP,-8.000,0.000,top,180
D_VM_TVS,8.000,0.000,bottom,0
```

The repaired output is [expected.csv](expected.csv); only `D_VM_TVS`'s rotation becomes `180`. The top control remains `180`.

## Cause and existing repair

Core places bottom pads with an X reflection (`flipY()` from transformation-matrix), inside the board rotation. `getUnrotatedLocalPcbElements` instead reflects Y before undoing rotation. At bottom/180 this changes the recovered frame from `topside_left` to `bottomside_right`; the CSV exporter consumes that incorrect frame and adds an erroneous 180-degree offset.

The same defect already has an open repair, [Core #5461](https://github.com/tscircuit/core/pull/5461), stacked on [Core repro #5827](https://github.com/tscircuit/core/pull/5827). This PR adds diode/net-specific visual and exact CSV evidence; it does not duplicate that repair. The expected SVG was generated using the orientation-analysis source from repair commit `ec9f045e3bc0942749f10d059844e0bdec75adc8` on Core main `09434f3990f79c3ff2e1b2de6e599fe28dddcfe5`.

## Validation

```sh
bun install
bun test tests/repros/repro-bottom-diode-pin1-fabrication.test.tsx
```

The current test intentionally records the faulty behavior. With #5461's source applied, its inline CSV assertion fails with `bottom,180` received instead of `bottom,0`. Regenerating both snapshots then passes; the stripe outline moves to pin 1/VM. The repair plus the existing orientation/cache and diode-polarity suites passed 5 tests / 26 assertions. Full TypeScript checking passed with a 6 GB Node heap; the default 2 GB heap ran out of memory. Biome formatting passed.

A local quarter-turn audit tested the two-pad diode and a rectangular four-pad control with unique pin numbering on top and bottom (16 placements at 0/90/180/270). Current Core recovered 12/16 canonical frames correctly; #5461 recovered 16/16. Emitted pad geometry and CSV placement coordinates were identical before/after. The four failures are variants of this same inverse-transform defect.

Supplier-specific bottom-angle conversion and independent factory offsets are separate from this Core fix and are already covered by open [circuit-json-util #341](https://github.com/tscircuit/circuit-json-util/pull/341) and its linked exporter/CLI stack. This repro proves the 180-degree frame error, without claiming that the Core repair alone verifies every supplier assembly convention.

No live vendor upload or assembled hardware was tested. Factory offsets for real parts, the exact historical uploaded CSV, and current vendor preview behavior were not verified here.
