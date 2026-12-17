# RP2040 RV1 placement-origin reproduction

This fixture retains the real RK09D1130C2P potentiometer from public
`MustafaMulla29/rp2040-bldc-double-sided@0.1.6`, release
`f29bb1b8-2966-4dae-86c5-00e0931885b4`.

- [Original TSX](https://api.tscircuit.com/package_files/download?package_release_id=f29bb1b8-2966-4dae-86c5-00e0931885b4&file_path=imports%2FRK09D1130C2P.tsx)
- [Original model](https://api.tscircuit.com/package_files/download?package_release_id=f29bb1b8-2966-4dae-86c5-00e0931885b4&file_path=assets%2Fmodels%2Frk09d1130c2p.glb)
- [Full factory input](https://api.tscircuit.com/package_files/download?package_release_id=f29bb1b8-2966-4dae-86c5-00e0931885b4&file_path=dist%2Fpcb%2Fcircuit.json.gz)
- [Published factory CPL](https://api.tscircuit.com/package_files/download?package_release_id=f29bb1b8-2966-4dae-86c5-00e0931885b4&file_path=manufacturing%2Fcpl.csv)

The original footprint, aliases, supplier code, native CAD model/origin and
RV1's placement `(65.510, 28.300) mm`, top, 0 degrees are retained. The TSX is
formatted for this repo; its unused model-generating JSCAD export is omitted,
and its asset import points to the identical local GLB. The original 63,228-byte
GLB SHA-256 is `805d43f9a36748a55309e705b0911c071066d85c20ca1f1343cafb73fd7947bf`.

The test executes the real component TSX on a display board, with unrelated
parts and routing omitted. Its native origin, CAD pose and pin-1 hole match the
published board. The display outline differs from the full controller; no pad,
hole or model coordinate is adjusted to create the failure.

The single generated figure shows executed TSX, emitted Circuit JSON, concrete
JLCPCB CSV and actual/reference top and bottom 3D views together. The preview
replaces only native CAD XY with exported CSV XY. Hole geometry, model bytes,
model origin and angle are unchanged. Both faces label the pin-1 hole. The
published GLB's pin-1 mesh is within 0.000133 mm of that hole at the native
origin (original model rounding), and about 0.725 mm away at the faulty row.
This is a software-frame replay, not a measured supplier placement datum.

The generic correction already merged in `circuit-json-to-pnp-csv#27` after
repro `#26`. This consumer regression exposes Core's old `^0.0.20` declaration;
the repair adopts the released exporter, without reimplementing its algorithm.
Core's converter declarations are copied by tscircuit's dependency-sync script.
Downstream consumers and bundled CLI releases must adopt the new dependency.

The board also has its own CPL writer using `p.center`. A Core dependency update
cannot change that custom writer. Its separately verified one-line project
correction remains a project change, and is not represented as fixed by this PR.
No new vendor preview, full source-board rebuild or hardware verification is
claimed.
