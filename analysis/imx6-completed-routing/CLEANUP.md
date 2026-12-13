# i.MX6 convention cleanup

Compare the working i.MX6 stack with the cleaned implementations. This is a source/preview comparison, not a new published release.

The Bus code extracts segment collection, copper indexing and per-conductor coupling measurement into named module functions with explicit types. The arithmetic and accumulation order are unchanged. The autorouter uses its standard activeSubSolver interface, names pre-attachment point pairs precisely and propagates selected BGA failures. BGA eligibility reuses the existing grid, copper and local escape search before selecting the strategy; shared-pad branches stay with the graph router. No new solver, search radius, fixture geometry, routing rule, pipeline stage or circuit API is introduced.

This preserves the original i.MX6 improvement: 42/53 on the length-only setup, timeout on the same explicit coupled request before the fixes, then 53/53 with all seven requested length checks and three declared coupling limits met. Four imported assessment-only timing references remain unmet.

## Real Core circuits

[All-ten fresh comparison and exported-copper audit](https://github.com/tscircuit/core/actions/runs/49163710159). Same SDK 0.0.3346, checks 0.0.285, Bun 1.4.3, approved benchmark bb46b37, one sample/thread and 120-second budget. Copyfile installations have separate writable files; actual bundle hashes and SDK→Core identity are checked. Core’s embedded Bus implementation contains the extracted measurement code.

| Board | Working connected | Cleanup connected | Working → cleanup time | Copper |
|---|---:|---:|---:|---|
| OrangeCrab | 50/50 | 50/50 | 14.64 → 14.65 s | Identical |
| H3 | 0/53 | 0/53 | 120.02 → 120.02 s | Identical |
| A64 | 0/77 | 0/77 | 7.90 → 7.85 s | Identical |
| STM32MP157 | 0/74 | 0/74 | 120.02 → 120.02 s | Identical |
| A13 | 96/96 | 96/96 | 17.73 → 17.34 s | Identical |
| H616 | 53/53 | 53/53 | 107.93 → 107.39 s | Identical |
| ButterStick | 55/55 | 55/55 | 61.18 → 62.59 s | Identical |
| Glider | 49/49 | 49/49 | 33.61 → 33.57 s | Identical |
| i.MX6 | 53/53 | 53/53 | 57.36 → 56.90 s | Identical |
| iCEPi | 50/50 | 50/50 | 38.65 → 38.75 s | Identical |

All ten comparisons preserve exact exported copper hashes and previously passing matching checks. Seven boards remain complete, with 406/610 signals connected. H3 and STM32 time out; A64 remains blocked. Zero physical findings on exported copper does not mean an incomplete board passed connectivity. ButterStick retains its two existing unmet requested length checks; A13’s imported reference assessments remain unmet in five of six cases.

The exact i.MX6 Circuit JSON hash remains 1c25644f7d1148c5d11a8a9ccbb34c2ba90a85c51da7924908ded10e44a08d31. All 52 supplied bus paths remain fixed. Worst uncoupled conductor lengths stay at DQS0 5.296 mm, DQS1 2.820 mm and clock 7.488 mm, each below the declared 7.5 mm. Previously passing declared coupling also stays unchanged on OrangeCrab, H616, Glider and iCEPi. Existing before/after images remain accurate; cleanup changes no snapshots.

## Dataset18 and AM3352

[Dataset18, official harness on the actual compared autorouter bundles](https://github.com/tscircuit/core/actions/runs/49163632018): 16/16 solved and DRC-clean on both, no per-case via/lint changes. P50 9.870→9.930 s; P95 31.187→31.127 s; total 201.893→201.991 s (+0.05%). These are paired cleanup measurements; do not compare their absolute times with older runners to claim a release speedup.

[All 11 fresh AM3352 solves](https://github.com/tscircuit/bus-lanes-solver/actions/runs/49160407053): 47/47 connected and accepted in every case on both revisions, identical recorded bus and pair skews. P50 61.042→60.921 s; P95 650.800→598.137 s. Same inputs, Blacksmith and 3600 seconds per solver/sample. Raw reports and per-case comparisons are retained by the workflow. No general speedup claim.

## Memory controls

[Fresh base-head-head-base controls](https://github.com/tscircuit/core/actions/runs/49164462619) repeat i.MX6 and iCEPi after one pair showed higher head RSS. All eight solves complete with identical copper and requested matching checks.

| Board | Base mean time | Cleanup mean time | Base mean peak RSS | Cleanup mean peak RSS |
|---|---:|---:|---:|---:|
| i.MX6 | 56.653 s | 53.492 s | 3663 MiB | 2979 MiB |
| iCEPi | 38.044 s | 38.061 s | 1855 MiB | 1756 MiB |

The high peaks did not repeat on head; large peaks also occurred on base. No consistent memory increase was demonstrated, and the small controls do not establish a general memory reduction. Existing tradeoffs against the original unfixed integration remain documented in RESULTS.md: H616’s earlier balanced runtime cost was +5.1%, OrangeCrab gained six vias, and iCEPi changed copper without adding vias. Cleanup itself preserves the working copper on all ten boards.

## Checks and revisions

Core 10 Bun shards, smoke and preview pass. Bus 6 Bun shards, all 11 AM3352, types, format, build and package checks pass. BGA 13 tests / 357 assertions, types, format and site build pass. All nine autorouter Bun shards, types, format, build and code checks pass.

Final source: Core 4f5304702f284c923d126548c75ffa76490a616e; autorouter 6ce1c632824f830909f1c183a8cc04f6405d9853; Bus 2d37175f934aed0cab05dfecbce9dad083716391; BGA 4f10913238e62cd40bd294bc6329a4a6375058a2. Baseline Core 4f74d0c / Bus 9001f2b / working autorouter package b3b834f (built from 3c00ef2; runtime source equivalent to PR head 189d813’s merged Power pin). Exact package hashes, all 20 Core rows, 32 Dataset18 rows, coupling audit and balanced controls are in cleanup-results.json.

Core remains Draft until reviewed preview pins are replaced with matching published versions. The first H616 stack stays intact. No merge, npm publication, force push or reviewer reply was performed.
