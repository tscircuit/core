# Allwinner H3 DDR3 16x1 reference board

This two-layer DDR reference design has 20 footprints, 479 pads and 59 nets with at least two pads. The processor, RAM and 53 DDR connections reuse the adjacent H3 fixture. The 18 passives include the clock termination, impedance-calibration resistors, reference divider and decoupling capacitors. The TSX uses `VCC_DRAM` for the source rail named `VCC-DRAM`. [Source PCB](https://github.com/hvwyl/allwinner-h3-ddr3-16x1-kicad/blob/02e365b21363a17710e0f96072c0844940495567/project/allwinner-h3.kicad_pcb) · [Trace widths and via dimensions](https://github.com/hvwyl/allwinner-h3-ddr3-16x1-kicad/blob/02e365b21363a17710e0f96072c0844940495567/project/allwinner-h3.kicad_pro)

Routing starts with empty copper. Each byte requests fanout from the two BGAs for its data, strobes and mask, followed by the default autorouter. A final phase routes the remaining signals and both supply nets. Each DQS pair has a 0.254 mm skew limit. DQ is matched to DQS within 1.27 mm. The mask targets preserve the original board's measured DM-to-DQS offsets. [H3 timing references](https://github.com/ShiboSoftwareDev/core-ddr-benchmark/blob/16b6352dc25e951192d88cb99a7cfe96abf62285/circuits/ddr-constraints.json)

```sh
bun test tests/repros/repro-full-h3-ddr3-reference.test.tsx
```
