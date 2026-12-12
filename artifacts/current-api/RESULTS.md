# DDR routing with the existing API

The mean-reference API is not required for this work. The current Core integration changes only the Bus and benchmark pins plus one inspected existing snapshot. The Bus follow-up changes one condition: grid-jog cleanup runs before ordinary range matching as well as reference matching. No new solver, API, search option or dependency is introduced.

The published baseline is tscircuit 0.0.3342 / Core 0.0.2528 / Bus 0.0.79 / autorouter 0.0.1176 / Fanout 0.0.108. All ten published-release results preserve the copper and connectivity of 0.0.3339. During verification, tscircuit 0.0.3344 published with byte-identical runtime files and the same Core dependency; those results apply unchanged to the latest SDK. Source comparisons use the same Checks 0.0.285 validator, Bun 1.4.3, one render per board and the unchanged 120-second budget, with independent copied package files. The published SDK and Core export the same runtime.

## Published baseline versus the proposed requests and fixes

H616 receives conservative range bounds at the original numeric limits; its old KiCad mean rules remain separate source assessments. iCEPi receives explicit byte/mask and pair-coupling requests. Geometry and independent assessments are unchanged. These request changes are distinct from the solver-only comparison below.

| Board | Published connected | Proposed connected | Source planar checks, before → after | Main finding |
| --- | ---: | ---: | ---: | --- |
| OrangeCrab | 50/50 | 50/50 | 10/10 → 10/10 | Cleanup avoids expensive routing/tuning retries |
| H3 | 0/53 | 0/53 | Incomplete | 120-second timeout; no accepted copper |
| A64 | 0/77 | 0/77 | Incomplete | Bus planning fails; no accepted copper |
| STM32MP157 | 0/74 | 0/74 | Incomplete | 120-second timeout; no accepted copper |
| A13 | 96/96 | 96/96 | 1/6 → 1/6 | Five source timing checks remain unmet |
| H616 | 53/53 | 53/53 | 5/9 → 8/9 | All three stricter ranges pass; later clock branching breaks one target |
| ButterStick | 55/55 | 55/55 | 5/14 → 5/14 | Nine source timing checks remain unmet |
| Glider | 49/49 | 49/49 | 3/3 → 3/3 | Planar checks preserved; delay assessment remains separate |
| i.MX6 | 42/53 | 42/53 | Incomplete | Eleven signals remain disconnected |
| iCEPi | 50/50 | 50/50 | 5/9 → 9/9 | Existing API now meets all nine planar source checks |

Both total 395/610 connected signals and six complete boards. Exported copper has zero physical or layer findings. Empty failed outputs are not DRC-clean completed boards. Manufacturer limits and original-copper preservation targets remain distinguished in the benchmark.

## Solver-only controls

With identical complete iCEPi requests, published Bus80 fails at 0/50; Bus339 connects 50/50, passes 9/9 planar source checks and all three declared controller-to-memory coupling checks, with zero physical findings. The resulting copper hash is `ca7d1d35cc9a89207386201b2537407c21b7f8e0b7c166f1ef5c3f326cfbc8b0`. No proposed mean-API package is installed.

With identical H616 range requests, Bus339 times out with no accepted copper. The one-condition cleanup connects 53/53 in 112.55 seconds, with zero physical findings and all three requested range bounds met. The final board passes 8/9 source checks; it is not fully timing compliant.

The same cleanup preserves connectivity and physical findings on all ten boards. Seven other boards retain identical copper; OrangeCrab and ButterStick change routing without losing a previously met source check. H616 gains completed copper. The rejected early-carrier/analytic experiment is not included: it regressed i.MX6 from 42 to 0 connected and changed an eight-layer test.

| OrangeCrab balanced base/head/head/base control | Bus339 | Cleanup |
| --- | ---: | ---: |
| Render, two-run mean | 75.78 s | 18.82 s |
| Render range | 73.76–77.80 s | 18.48–19.17 s |
| Peak RSS, two-run mean | 2,580 MiB | 1,592 MiB |
| Connected / planar source checks / physical findings | 50/50; 10/10; 0 | 50/50; 10/10; 0 |
| Declared paired-path coupling | 3/3 | 3/3 |

This is a 4.03× OrangeCrab speedup and 38.3% lower observed peak RSS on this runner. It is not a general timing or memory guarantee. Repeated inputs and per-revision copper hashes match exactly.

![Completed OrangeCrab routing before and after cleanup](orangecrab-before-after.png)

## Remaining clock issue

H616's clock pair has 0.076199 mm skew immediately after Bus routing. The remaining autorouter stage adds branch copper that shortens one electrical source-to-memory path from 11.058774 to 10.691600 mm; the other stays 11.134973 mm. Final skew is therefore 0.443374 mm, exceeding both the declared 0.0762 mm bound and the original measured 0.096629 mm target. The named bus trace record stays unchanged. This is a real physical-path issue; a new skew-reference API does not solve it.

Coupling numbers above cover the declared source-to-memory paths. Complete electrical clock branches require separate checking: iCEPi measures 7.725/5.638 mm uncoupled, so one leg exceeds the 7.5 mm engineering target. These results do not establish whole-clock-tree coupling compliance or hardware DDR qualification.

## AM3352 regression checks

All eleven AM3352 cases freshly solve 47/47 signals on both revisions, passing fixed-copper preservation, DRC, matching and coupling. Complete copper hashes, validation records and iterations are identical. Every completed image was inspected; the freshly regenerated PNGs are byte-identical to the earlier gallery. [Per-case times and all eleven images](am3352.md). The unchanged per-solver budget is 3,600 seconds.

The balanced complete-CA repeat used fresh base/head/head/base runs. Before: 144.36/148.18 s; cleanup: 146.45/147.70 s. Means were 146.27 → 147.08 s (+0.55%), with overlapping ranges and identical accepted validation, inputs and 72,631 iterations. The earlier single-pair increase did not reproduce at that magnitude; this is not a general AM3352 speedup claim. [Balanced control](https://github.com/tscircuit/core/actions/runs/49004260500).

All six Bus Bun shards pass on the final snapshot-only head, along with types, format, packaging and preview builds. All ten Core Bun shards, types, exports and smoke tests pass. Core's package policy deliberately blocks merging a preview dependency; the published replacement is still required.

## Evidence

- [Published and existing-API source comparisons](https://github.com/tscircuit/core/actions/runs/48997056492)
- [Final one-condition all-ten comparison](https://github.com/tscircuit/core/actions/runs/49000531092)
- [Balanced OrangeCrab repeats](https://github.com/tscircuit/core/actions/runs/49001569373)
- [Electrical clock paths before and after the remaining stage](https://github.com/tscircuit/core/actions/runs/49000183960)
- [Primary H3 layout guidance, verified document hash](https://github.com/tscircuit/core/actions/runs/48997103018)
- [Fresh paired AM3352 results and images](https://github.com/tscircuit/core/actions/runs/49001130258)
- [Fresh 11/11 AM3352 acceptance](https://github.com/tscircuit/bus-lanes-solver/actions/runs/49000071621)

The final Bus snapshot-only commit preserves the tested production blob `80e71e4303e0d14cf4c6d638c65bd93e21dadaab`. The only updated snapshots are existing H616 fixtures, visually inspected after their route/DRC/timing assertions passed. The source stack is not a published baseline. Core remains a draft because its preview pin is blocked by repository policy, and the H616 clock limitation remains explicit.
