# Bottom diode pin-1 frame in fabrication export

The snapshot on this branch records the known faulty `bottom,0` result. [The stacked repair snapshot](https://github.com/tscircuit/core/blob/fix/bottom-diode-cathode-fabrication/tests/repros/__snapshots__/repro-bottom-diode-pin1-fabrication.snap.svg) shows the corrected landing.

This reproduces the two-pad TVS case: pin 1/cathode is connected to **VM**, pin 2/anode to **GND**, and the authored rotation is 180 degrees. The pad dimensions and offset match the public SMAJ case. A top-side placement is the positive control. The controlled supplier zero has pin 1 at -X (`topside_left`).

![TSX, emitted Circuit JSON, CSV, and both annotated 3D views](../../../tests/repros/__snapshots__/repro-bottom-diode-pin1-fabrication.snap.svg)

This is **one generated snapshot**, with both 3D views together. The TSX and export call are extracted from the actual test source. The selected Circuit JSON fields, pad coordinates, and CSV rows come from the test's emitted data. The white cathode stripe and numbered VM/GND labels show the landing directly. There is no separate PCB snapshot for this repro.

The two equal-scale views share one GLB. They preview the controlled exported assembly pose: only CAD Z rotation is replaced by the CSV angle, preserving Core's positions and native bottom-layer flip. The JSON panel shows the original Core CAD rotation separately. At 0/180 degrees clockwise and counterclockwise supplier conventions agree. The original small OBJ is local synthetic geometry, without supplier CAD, account data, or external requests.

## Fabrication output

The exact entry point is `convertCircuitJsonToPickAndPlaceCsv(circuitJson, { supplier: "jlcpcb", requireSupplierRotation: true })`, using the existing locked exporter 0.0.20 and circuit-json-util 0.0.135.

[actual.csv](actual.csv) preserves the faulty output:

```csv
Designator,Mid X,Mid Y,Layer,Rotation
D_TOP,-8.000,0.000,top,180
D_VM_TVS,8.000,0.000,bottom,0
```

[expected.csv](expected.csv) changes only the bottom rotation to 180. The top stripe reaches pin 1/VM in both versions; the bottom stripe moves from pin 2/GND to pin 1/VM with the repair.

## Cause and attribution

Core places bottom pads with an X reflection (`flipY()` from transformation-matrix), inside the board rotation. The old frame recovery reflects Y before undoing rotation, producing `bottomside_right` instead of `topside_left` for this bottom/180 case. The CSV exporter consumes that incorrect metadata.

The targeted inverse-transform repair originated in **imrishabh18's [Core #5461](https://github.com/tscircuit/core/pull/5461)**, commit `ec9f045e3bc0942749f10d059844e0bdec75adc8`. Its original repro #5827 is closed. The successor [#6259](https://github.com/tscircuit/core/pull/6259) is stacked on the current visual repro [#6258](https://github.com/tscircuit/core/pull/6258), with attribution; the original contributor's branch and history remain intact.

## Validation

```sh
bun test tests/repros/repro-bottom-diode-pin1-fabrication.test.tsx
```

The composite snapshot uses zero percent pixel-difference tolerance, and the CSV has an independent inline assertion. A negative control substitutes the fixed golden into the unfixed repro: it fails the composite comparison (0.23% difference), proving the snapshot itself rejects the original defect. The top 3D image is byte-identical before/after; the bottom image changes. The stacked repair also has unconditional checks of 16 named diode/SOT-23 placements at 0/90/180/270 on both layers. The focused fabrication, quarter-turn, orientation/cache, and diode-polarity suites pass 7 tests / 50 assertions. Full TypeScript, class exports, and Biome are checked separately.

The exact public v1.0.55 fabrication helper reproduces `D_VM_TVS,-0.300,3.650,bottom,0`. Isolating the canonical frame correction changes only its rotation to 180. BOM is byte-identical and all 15 Gerber/drill outputs match after excluding generated creation-date comments.

No live vendor upload, exact historical uploaded file, real-part factory-zero verification, or assembled hardware is claimed. Supplier bottom-angle conventions and factory offsets have separate existing work in [circuit-json-util #341](https://github.com/tscircuit/circuit-json-util/pull/341).
