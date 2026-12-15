A13 reaches 96/96 signals with zero physical findings and all six declared pair skew/coupling limits met on Core c5405e9 / Bus 6608d6f / Fanout 8a0e327. Both sides of the accepted comparison use the same six-pair request; the earlier published three-pair request already connected 96/96.

| Original-board byte comparison | Measured deviation | Preserved target |
| --- | ---: | ---: |
| Byte 0, complete copper paths to DQS | 12.907589 mm | 2.287858 mm |
| Byte 1, complete copper paths to DQS | 14.435260 mm | 2.463370 mm |

These are measured preservation targets from the original PCB, not manufacturer maxima. They remain exceeded. The four bus elements in [the current A13 TSX](https://github.com/ShiboSoftwareDev/core-ddr-benchmark/blob/963e0deb3f8c915d09b42ec3e80eda45cfe86d82/user-circuits/a13.tsx) declare membership, routing phase and layers, with no byte-wide length bound. The six differential-pair elements request local pair matching and coupling.

Each A13 bit crosses a series resistor. Its complete copper length includes a CPU-to-resistor connection and a distinct resistor-to-DRAM connection. [BusLengthMatchingPath](https://github.com/tscircuit/bus-lanes-solver/blob/6608d6fe784542343e22ce5b0b1d033df5edb59a/lib/types.ts) identifies one electrical connection; [measureSignalPath](https://github.com/tscircuit/bus-lanes-solver/blob/6608d6fe784542343e22ce5b0b1d033df5edb59a/lib/measure-signal-path.ts) measures its connected copper. Matching every separate leg to one length, or assigning arbitrary half-budgets, would impose a different requirement.

If the byte comparisons are part of acceptance, the next change needs an explicit complete-signal timing model that preserves the distinct electrical nets while summing their constituent copper paths. The routing/tuning stage should derive each movable leg's residual allowance from the actual other legs and preserve the existing pair-coupling bounds. The public API shape and component traversal semantics need a deliberate design; no such feature is included in the current four PRs.

Evidence: [all ten paired Core gates](https://github.com/tscircuit/core/actions/runs/49439685846), [strict numeric records](./ddr-a13-final-6608d6f-comparison.json). The other nine boards retain identical copper. The A13 CPU clock meets the absolute uncoupled-length limit but has only 11.6% coupled copper, so no full signal-integrity closure is claimed.
