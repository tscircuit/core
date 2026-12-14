# ButterStick complete-request routing

Verified published stack: tscircuit 0.0.3350, Core 0.0.2531, autorouter 0.0.1178, bundled Bus Lanes 0.0.83 and Fanout 0.0.108. The previous i.MX6 work is present in the selected implementations. Version labels alone were not used as proof; executed bundles, source-map entries and package resolution were checked.

The next sample is ButterStick. Its original TSX already routes 55/55 on x86, but omits two U12 strobe pairs and declares no coupling bounds. Benchmark #45 adds those missing public-API requests and corrects the duplicated U12 inter-byte group. Both sides below use that same complete TSX, unchanged geometry and clearances, checks 0.0.285, Bun 1.4.3, one worker and the original 120-second limit. Writable package files are independent.

| Board | Published connected | Candidate connected | Runtime before → after | Finding |
| --- | --- | --- | --- | --- |
| OrangeCrab | 50/50 | 50/50 | 15.59 → 15.57 s | Requested checks pass |
| H3 | 0/53 | 0/53 | 120 → 120 s | Bus-stage timeout |
| A64 | 0/77 | 0/77 | 7.82 → 7.76 s | Bus-stage failure |
| STM32MP157 | 0/74 | 0/74 | 120 → 120 s | Bus-stage timeout |
| A13 | 96/96 | 96/96 | 19.80 → 20.17 s | Requested pair checks pass; no coupling bound declared |
| H616 | 50/53 | 50/53 | 120 → 120 s | Near-deadline remaining stage on both revisions |
| ButterStick | 0/55 | 55/55 | 120 timeout → 82.56 s | 8/8 declared length checks, 6/6 coupling checks |
| Glider | 49/49 | 49/49 | 39.31 → 35.53 s | Requested checks pass |
| i.MX6 | 53/53 | 53/53 | 61.20 → 58.78 s | Requested checks pass |
| iCEPi | 50/50 | 50/50 | 43.02 → 43.31 s | Requested checks pass |

This x86 comparison improves 348→403/610 connected signals and five→six complete boards. Exported copper has zero physical findings on both sides. H616 completed 53/53 in four balanced repeats with identical copper; its shared deadline variability is not an improvement or a demonstrated new connection regression. These single-pair timings do not establish a general speedup. ButterStick peak RSS increases from 1458 MiB for an incomplete result to 2557 MiB for completed routing.

The fixes address separate failures encountered along the actual pipeline:

1. Fanout reuses one physical escape for independently named paths from the same pad.
2. Bus Lanes retains shared electrical ownership and attaches branch routes to verified connected barrels and wire junctions. Fixed copper and physical layers remain protected; carrier ranking is unchanged.
3. BGA qualification uses the existing joint reservation stage. The existing router may reach a farther same-net barrel while retaining the short reach restriction for newly placed vias. Via placement receives the same copper-spacing rule as final validation.
4. Autorouter integrates that existing BGA strategy for shared MST terminals. Core only changes three dependency pins. No new solver is introduced.

ButterStick's six pairs meet 0.254 mm skew; both inter-byte groups meet 2.54 mm skew. Maximum uncoupled copper is 7.0444 mm per conductor at the native 0.0889 mm trace gap, below the requested 7.5 mm target. This target is an engineering bound. Imported assessment-only DQ/CA timing rules are still unmet; eight declared checks passing is not complete manufacturer timing closure.

**The strict complete request is not ready on ARM.** Source and packaged ARM runs both time out in the first 58-path bus search, before accepted copper is exported. The original main benchmark request completes ButterStick 46→55/55 and increases three→four complete ARM boards, but it omits the additional requests and cannot establish their success. The CPU profile identifies repeated surface A* work and collision checks. A transition-cost lower-bound experiment did not clear the deadline and was not added to product PRs. Five follow-up experiments remain outside the product PRs: transition-cost lower bounds, raster-history caching, the existing grid frontier alone, target bounding boxes, and exact multi-target grid distances. None clears the strict ARM deadline. Target bounds also miss the x86 deadline; the exact field completes x86 in 90.32 s but establishes no improvement over the smaller working stack. No performance experiment was promoted.

All product checks are green: Fanout eight Bun shards, Bus six, autorouter nine and Core ten, plus their applicable types/build/format/package checks. All 11 AM3352 cases freshly pass on both revisions with identical validation and iterations; a balanced control is +1.4% with overlapping ranges. Dataset18 remains 16/16 solved and DRC-clean, with unchanged per-case vias and lint. PRs remain draft because of the strict ARM limitation and preview dependency pins.

Evidence: [all ten packaged boards](https://github.com/tscircuit/core/actions/runs/49223830441), [original-request ARM](https://github.com/tscircuit/core/actions/runs/49223779215), [strict packaged ARM](https://github.com/tscircuit/core/actions/runs/49227142729), [CPU profile](https://github.com/tscircuit/core/actions/runs/49228534585), [H616 controls](https://github.com/tscircuit/core/actions/runs/49225058123), [AM3352](https://github.com/tscircuit/bus-lanes-solver/actions/runs/49220425847), [AM timing control](https://github.com/tscircuit/core/actions/runs/49224297366), [Dataset18](https://github.com/tscircuit/tscircuit-autorouter/actions/runs/49222881236). Exact heads, bundle hashes and compact measurements are in [RESULTS.json](RESULTS.json).

PRs: Fanout [421](https://github.com/tscircuit/fanout-solver/pull/421) → [422](https://github.com/tscircuit/fanout-solver/pull/422); Bus [346](https://github.com/tscircuit/bus-lanes-solver/pull/346) → [347](https://github.com/tscircuit/bus-lanes-solver/pull/347); BGA [23](https://github.com/tscircuit/bga-escape-routing-solver/pull/23) → [24](https://github.com/tscircuit/bga-escape-routing-solver/pull/24); autorouter [4280](https://github.com/tscircuit/tscircuit-autorouter/pull/4280) → [4281](https://github.com/tscircuit/tscircuit-autorouter/pull/4281); benchmark [45](https://github.com/ShiboSoftwareDev/core-ddr-benchmark/pull/45); one Core integration [6210](https://github.com/tscircuit/core/pull/6210).
