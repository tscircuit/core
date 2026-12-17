# Bottom diode pin-1 frame in fabrication export

This branch asserts the corrected `bottom,180` result. [Visual repro #6258](https://github.com/tscircuit/core/pull/6258) is merged into main and records the faulty landing; [repair #6259](https://github.com/tscircuit/core/pull/6259) now targets main.

The repro uses the actual public SMAJ16A / C20419815 import and its original CAD model from NEMA8 controller v1.0.55. `D_VM_TVS` retains its reported placement **(-0.300, 3.650), bottom, 180 degrees**, pin 1/cathode on **VM**, pin 2/anode on **GND**. The complete component import is retained; unrelated controller components are reduced to a direct VM connection. A top placement is added as a positive control. [Fixture provenance and exact sources](../../../tests/fixtures/nema8-tvs/README.md).

![TSX, emitted Circuit JSON, CSV, and both annotated 3D views](../../../tests/repros/__snapshots__/repro-bottom-diode-pin1-fabrication.snap.svg)

This is one generated snapshot with both 3D views together. Actual TSX and the fabrication call are extracted from the test source. Selected Circuit JSON, pad geometry and CSV rows come from the emitted data. The original cathode band and numbered VM/GND labels show the landing. Both physical faces also carry silkscreen saying **CATHODE STRIPE / MUST FACE PIN 1 / VM**, with an arrow to the expected cathode pad. No separate PCB snapshot is needed.

The cameras share one GLB, target, scale and board frame: +Y stays up and +X reverses when viewed below. Face labels and component positions distinguish the two sides. The same package can look similar when correctly mounted on either face; the relevant proof is which named pad its cathode reaches.

The views preview the exported assembly pose by replacing only CAD Z rotation with the CSV angle, retaining native CAD positions, bottom flip and original model origin. The JSON panel shows the original Core CAD pose separately. At 0/180 degrees both angle directions agree. The original public model is cached unchanged for deterministic rendering; its generic SS310 body text is retained. This is a controlled export preview, not a vendor renderer or an independent measurement of factory zero.

## Fabrication output

The entry point is `convertCircuitJsonToPickAndPlaceCsv(circuitJson, { supplier: "jlcpcb", requireSupplierRotation: true })`, using the existing locked exporter 0.0.20 and circuit-json-util 0.0.135, matching the public release's fabrication helper.

[actual.csv](actual.csv) preserves the faulty output:

```csv
Designator,Mid X,Mid Y,Layer,Rotation
D_TOP,-0.300,-3.650,top,180
D_VM_TVS,-0.300,3.650,bottom,0
```

[expected.csv](expected.csv) changes only the bottom rotation to 180. The top stripe reaches pin 1/VM in both versions; the bottom stripe moves from pin 2/GND to pin 1/VM with the repair.

## Cause and attribution

Core places bottom pads with an X reflection (`flipY()` from transformation-matrix), inside the board rotation. The old frame recovery reflects Y before undoing rotation, producing `bottomside_right` instead of `topside_left` for this bottom/180 case. The CSV exporter consumes that incorrect metadata.

The inverse-transform repair originated in **imrishabh18's [Core #5461](https://github.com/tscircuit/core/pull/5461)**, commit `ec9f045e3bc0942749f10d059844e0bdec75adc8`. Its original repro #5827 is closed. The successor repair preserves attribution; the original contributor's branch and history remain intact.

## Validation

```sh
bun test tests/repros/repro-bottom-diode-pin1-fabrication.test.tsx
```

Normal PR CI regenerates the image and compares it against the committed golden; it does not accept or commit a changed image automatically. A mismatch fails the test and produces a visual diff. Explicit snapshot-update mode (`BUN_UPDATE_SNAPSHOTS=1` or the repository's `/update-snapshots` command) replaces image goldens for review. The CSV expectation and unconditional quarter-turn frame assertions provide independent checks; updating an image alone does not approve a changed rotation.

The composite uses zero percent pixel-difference tolerance, plus an independent CSV assertion. A negative control compares the unfixed repro with the fixed golden to confirm that the visual assertion itself rejects the original defect. The top 3D image is byte-identical before/after; the bottom changes. The repair also asserts all 16 named diode/SOT-23 placements at 0/90/180/270 on both layers unconditionally.

A local fidelity comparison found identical published D_VM_TVS pad positions/dimensions, placement, supplier frame and native CAD position/rotation/origin. The public v1.0.55 fabrication helper reproduces `D_VM_TVS,-0.300,3.650,bottom,0`; isolating the frame correction changes only its rotation to 180. BOM is byte-identical, and all 15 Gerber/drill files match after excluding generated creation-date comments.

No live vendor upload, exact historical uploaded file, real-part factory-zero measurement or assembled hardware is claimed. Supplier bottom-angle conventions and factory offsets have separate existing work in [circuit-json-util #341](https://github.com/tscircuit/circuit-json-util/pull/341).
