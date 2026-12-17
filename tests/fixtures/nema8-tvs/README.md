# Public NEMA8 TVS fixture

This is the real `SMAJ16A` import used by `D_VM_TVS` in public package
`ShiboSoftwareDev/nema8-20mm-dual-usbc-stepper-controller` v1.0.55, release
`e0c6d48c-1328-4de0-a838-80b295713d7d`.

- [Original component TSX](https://api.tscircuit.com/package_files/download?package_release_id=e0c6d48c-1328-4de0-a838-80b295713d7d&file_path=imports%2FSMAJ16A.tsx)
- [Original board TSX](https://api.tscircuit.com/package_files/download?package_release_id=e0c6d48c-1328-4de0-a838-80b295713d7d&file_path=index.circuit.tsx)
- [Published Circuit JSON](https://api.tscircuit.com/package_files/download?package_release_id=e0c6d48c-1328-4de0-a838-80b295713d7d&file_path=dist%2Findex%2Fcircuit.json)
- [Original model](https://modelcdn.tscircuit.com/easyeda_models/assets/C20419815.obj?uuid=d97f74ae762a4a9ea2346cb246f4c588)

`smaj16a.tsx` is the original complete component, with Biome formatting only.
A local comparison rendered the original and formatted imports to identical
Circuit JSON. Its footprint, pin aliases, supplier C20419815, symbol and CAD
properties are retained. `tests/repros/assets/C20419815.obj` caches the original
79,255 model bytes unchanged, SHA-256
`2961a376e2480d1195c1127beb771aa53c8b88dc1c56985d77c4fcc1928f70a7`.
The asset's generic body text reads SS310; it is the asset referenced by the
published SMAJ16A import. It has not been relabeled or rotated to fit the test.
This CAD asset does not independently establish the supplier's factory-zero pose.

The repro retains `D_VM_TVS` at (-0.3, 3.65), bottom, 180 degrees, with pin 1 /
cathode on VM and pin 2 / anode on GND. The supplier mock returns the original
canonical numbered pad geometry, matching the released supplier pin-1 frame.
It does not make a new live supplier lookup. Pad positions/dimensions, PCB
placement, native CAD position/rotation/origin and supplier frame match the
published component records exactly; the repair changes the authored pin-1 frame.

The test reduces unrelated components/routing to one direct cathode-to-VM trace,
adds a top-layer positive control, and uses an 18 mm display board. Display-only
face, net and axis annotations are added after the fabrication CSV is captured.
Both cameras share one board origin and keep +Y up, so +X reverses below. This
is a faithful extraction of the failing component, not a full-board fabrication
or routing reproduction.
