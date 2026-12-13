i.MX6 now completes all 53 signals, all seven requested length checks and all three declared coupling budgets with zero physical DRC findings. The actual Core PR package completes in 60.737 s with a 3890 MiB peak RSS, inside the unchanged 120-second board budget.

This is a source/CI-package result, not a published npm release. Core #6209 changes three pins only and stays draft until the corresponding published dependencies are available.

The initial length-only user circuit connected 42/53. Applying the six approved public coupling properties without the fixes times out at 0/53. Both sides of the controlled comparison use the exact same stricter TSX, physical fixtures, routing groups, original length limits and validator. No fixture geometry or timeout changes manufacture this gain.

Two routing defects prevented completion: shared tuning-bank corners separated paired conductors, and the remaining BGA routing lost fixed copper ownership and could not reuse its own exact barrel. The autorouter also invoked the existing BGA strategy after port planning could already reject those reachable terminals. The fixes preserve shared bend spacing, refine conservative measurement only when necessary, retain same-net pad aliases/barrels, and prepare the existing BGA plan before port planning. No new solver or user API is introduced.

| Board | Initial length-only connected | Latest connected | Main finding |
|---|---:|---:|---|
| OrangeCrab | 50/50 | 50/50 | 6/6 requested length checks; 3/3 coupling; vias 98 → 104 |
| H3 | 0/53 | 0/53 | Times out on both; no completed copper |
| A64 | 0/77 | 0/77 | Routing failure on both; no completed copper |
| STM32MP157 | 0/74 | 0/74 | Times out on both; no completed copper |
| A13 | 96/96 | 96/96 | 5 imported timing references remain unmet; none requested through TSX |
| H616 | 53/53 | 53/53 | 6/6 requested plus 3/3 imported length checks; 3/3 coupling; same copper |
| ButterStick | 55/55 | 55/55 | 4/6 requested pair-skew checks; two still fail |
| Glider | 49/49 | 49/49 | 3/3 requested length checks; 3/3 coupling; same copper |
| i.MX6 | 42/53 | 53/53 | 7/7 requested length checks; 3/3 coupling; four imported timing references remain unmet |
| iCEPi | 50/50 | 50/50 | 3/3 requested plus 6/6 imported checks; 3/3 coupling; coupling improves |

Seven boards now finish routing and physical DRC, up from six; the three incomplete boards remain incomplete. Passing declared TSX constraints does not establish compliance with every imported hardware reference. In particular i.MX6 has four unmet assessment-only timing references and an additional 0.1 mm reference warning for DQS0, distinct from its actual 0.254 mm request.

| Controlled identical coupling requests | Base seconds | Head seconds | Base peak MiB | Head peak MiB |
|---|---:|---:|---:|---:|
| OrangeCrab | 15.766 | 13.474 | 1771.7 | 1477.0 |
| H3 | 120.021 | 120.027 | 1341.6 | 1280.7 |
| A64 | 8.344 | 8.228 | 1642.8 | 1577.4 |
| STM32MP157 | 120.024 | 120.020 | 1798.7 | 1725.5 |
| A13 | 17.447 | 17.567 | 1397.6 | 1371.4 |
| H616 | 99.568 | 105.221 | 1835.4 | 1759.2 |
| ButterStick | 64.609 | 64.600 | 2429.4 | 2437.0 |
| Glider | 35.505 | 35.309 | 1653.3 | 1443.0 |
| i.MX6 | 120.021 | 60.737 | 1352.4 | 3890.0 |
| iCEPi | 35.069 | 35.280 | 2026.4 | 1749.8 |

For i.MX6 this timing table compares the same coupled request (base 0/53 timeout), not its earlier 42/53 length-only result. H616 has a reproducible cost: balanced base/head/head/base measurements average 110.470 → 116.118 seconds (+5.1%), with identical copper and all requested checks still met. The package comparison above independently measures 99.568 → 105.221 seconds. These are completion fixes, not a general speedup.

Final coupling is measured on actual exported copper, not an intermediate candidate. All 52 completed i.MX6 bus physical paths remain exactly unchanged through autorouting. Worst conductor uncoupled lengths are DQS0 5.295913 mm, DQS1 2.820111 mm, clock 7.487795 mm, each under its declared 7.5 mm limit. The clock has about 0.0122 mm margin. This budget is an engineering target, not a claimed NXP requirement. It covers the three declared controller-to-memory paths, not every unconstrained termination branch.

Other declared coupling passes remain intact. iCEPi’s worst uncoupled conductor improves 6.446677 → 6.103312 mm with 90 vias retained. OrangeCrab retains all length/coupling/physical passes but uses six more vias (98 → 104). These two boards change copper; the other seven non-i.MX6 copper hashes are identical.

Dataset18: 16/16 solved and relaxed-DRC clean on both exact source heads, with every case preserving its via and lint counts. Same-machine ARM/Bun 1.4.2 P50 26.129989 → 26.125838 seconds; P95 82.184593 → 82.668726 seconds. Peak-memory variation is not a demonstrated improvement or consistent regression: the sample15 balanced control observed base 5278/2247 MiB and head 2201/2264 MiB; the original isolated head spike also occurred on base.

All 11 fresh AM3352 cases pass 47/47 connectivity, DRC, matching, coupling and fixed-copper preservation. Recorded skews are identical. P50 55.666 → 60.388 seconds (+8.5%); P95 617.144 → 589.802 seconds (−4.4%). This does not establish every case is faster. The linked artifact contains all paired per-case timings.

All 10 Core Bun shards, all 9 autorouter shards, all 6 Bus shards and 13 BGA tests / 353 assertions pass. Exact BGA type/format/site-build checks and the autorouter built-package consumer checks pass. No new slow Core tests were added.

Evidence:

- [Exact Core dependency-pin all-ten comparison](https://github.com/tscircuit/core/actions/runs/49131870063). Bun 1.4.3, checks 0.0.285, copyfile installs, independent base/head inodes, SDK RootCircuit identity, same bb46 TSX requests and 120-second budget.
- [Final implementation and exported-copper coupling audit](https://github.com/tscircuit/core/actions/runs/49133010483). The actual Core head bundle contains both Bus fixes; final i.MX6 Circuit JSON hash matches the inspected SVG/PNG capture exactly.
- [Official same-machine autorouter Dataset18](https://github.com/tscircuit/tscircuit-autorouter/actions/runs/49129712720); [per-case acceptance and balanced memory control](https://github.com/tscircuit/core/actions/runs/49132208133).
- [Fresh all-11 AM3352 comparison](https://github.com/tscircuit/bus-lanes-solver/actions/runs/49126716870), [paired report artifact](https://github.com/tscircuit/bus-lanes-solver/actions/runs/49126716870/artifacts/16681994421).
- [Balanced H616 control](https://github.com/tscircuit/core/actions/runs/49126824554).

PRs: [Bus343](https://github.com/tscircuit/bus-lanes-solver/pull/343), [BGA repro20](https://github.com/tscircuit/bga-escape-routing-solver/pull/20) → [BGA fix21](https://github.com/tscircuit/bga-escape-routing-solver/pull/21), [autorouter4276](https://github.com/tscircuit/tscircuit-autorouter/pull/4276), [benchmark44](https://github.com/ShiboSoftwareDev/core-ddr-benchmark/pull/44), [one Core integration6209](https://github.com/tscircuit/core/pull/6209). Upstream changes are ready for review; Core stays draft for its published-dependency policy.
