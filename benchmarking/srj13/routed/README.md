# SRJ13 mixed routing on 15 boards

[Core #6328](https://github.com/tscircuit/core/pull/6328) connects all 3,321 routing requests. Bus Lanes routes the 1,284 explicitly declared lanes in 147 groups. Pipeline9 connects the other 2,037 requests and preserves the bus copper. The bus handoff and completed boards have zero clearance or connectivity findings.

Each bus lane has two vias. Between the via rows, the lanes in a group follow the same turns at a constant pitch. These two-layer boards have no differential pair or length matching requirements.

## Measurements

The comparison uses [Bus Lanes before](https://github.com/tscircuit/bus-lanes-solver/commit/aaf26ffc85f5714449a7a162fe2f8bdf39e84bf3) and [after](https://github.com/tscircuit/bus-lanes-solver/commit/ee4ac4e31fbe015cc17d40f18e6cc6cd0ea8f3f0), with [Pipeline9 before](https://github.com/tscircuit/tscircuit-autorouter/commit/fa040bc92c21b58cc2ce4b400ee5c428af8013d6) and [after](https://github.com/tscircuit/tscircuit-autorouter/commit/d5d6664e56b326b2f10d20d9370d27de49647fc2). The bus requests matched byte for byte on all 15 boards. On all 11 previously completed boards the full handoff to Pipeline9 also matched byte for byte.

| Board | Previous | Current | Groups | Bus lanes | Other requests | DRC | Current (s) | Peak MiB |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 04 | 305/305 | 305/305 | 14 | 133 | 172 | 0 | 251.8 | 2,686 |
| 18 | Timeout | 254/254 | 12 | 83 | 171 | 0 | 90.6 | 2,019 |
| 19 | 260/260 | 260/260 | 15 | 136 | 124 | 0 | 202.3 | 2,182 |
| 20 | 242/242 | 242/242 | 15 | 138 | 104 | 0 | 199.9 | 2,290 |
| 23 | 290/290 | 290/290 | 17 | 141 | 149 | 0 | 210.5 | 2,215 |
| 24 | 218/218 | 218/218 | 12 | 113 | 105 | 0 | 120.8 | 2,046 |
| 25 | 405/405 | 405/405 | 12 | 126 | 279 | 0 | 274.6 | 2,432 |
| 26 | 80/253 | 253/253 | 10 | 80 | 173 | 0 | 101.6 | 1,892 |
| 29 | 137/297 | 297/297 | 16 | 137 | 160 | 0 | 208.8 | 2,010 |
| 30 | 260/260 | 260/260 | 18 | 126 | 134 | 0 | 143.3 | 2,473 |
| 41 | 160/160 | 160/160 | 1 | 17 | 143 | 0 | 243.1 | 1,633 |
| 46 | 81/81 | 81/81 | 1 | 6 | 75 | 0 | 63.2 | 1,107 |
| 47 | 84/84 | 84/84 | 1 | 17 | 67 | 0 | 96.6 | 1,651 |
| 48 | 14/105 | 105/105 | 2 | 14 | 91 | 0 | 159.5 | 1,283 |
| 50 | 107/107 | 107/107 | 1 | 17 | 90 | 0 | 86.8 | 1,621 |

A preliminary version stopped the pad search too early on board 23, which timed out at 300 seconds. The shared package exit pass restored the previous bus handoff. The current run completed in 210.5 seconds. The five-minute limit stayed in place throughout.

The [Core runner](https://github.com/tscircuit/core/tree/ca31bff0157dfd2ebe8f4ff2ab27acfcebe5b7b8/benchmarking/srj13) ran with Bun 1.4.3 on Linux, one process per board with a 300 s limit. These are local builds of the pinned sources. [Core CI](https://github.com/tscircuit/core/actions/runs/50804181650) separately installed the preview packages and checked the distribution. Wall times include rendering and exclude the separate validator. Several boards ran concurrently, so use the times as individual observations. [Verification data and SHA-256 hashes](verification.json) include both bundles, inputs, exported boards and images.

## Which change fixed each board?

The local builds below use the same Core runner, autorouter code, input hashes and timeout. Each column selects the same Bus Lanes build in both stages. The first two builds differ only in the branch and surface access changes. The final build adds the package landing and exit changes.

| SRJ13 | [#449](https://github.com/tscircuit/bus-lanes-solver/pull/449) | [#450](https://github.com/tscircuit/bus-lanes-solver/pull/450) | [#451](https://github.com/tscircuit/bus-lanes-solver/pull/451) |
| --- | ---: | ---: | ---: |
| 18 | Timeout | Timeout | 254/254 |
| 26 | 80/253 | 80/253 | 253/253 |
| 29 | 137/297 | 297/297 | 297/297 |
| 48 | 14/105 | 105/105 | 105/105 |

On 29 and 48 the #450 board exports were byte-identical to #451. On 26 the 80 completed bus lanes were clean, but all 173 ordinary requests were open until #451. On 18 the five-minute limit expired in Bus Lanes before Pipeline9 started.

Of the 11 previously complete boards, 8 exported byte-identical boards. Via counts and bus handoffs were unchanged on all 11. The changes in total wire length after trimming branch corners were 04 (+0.021 mm), 23 (+0.215 mm), 41 (+0.195 mm).

## Full boards and bus details

Red shows top copper and blue shows bottom copper. The right column dims the other traces on the same completed board. Each image links to the full resolution view.

| Board | All copper | Declared buses highlighted |
| --- | --- | --- |
| **04** | ![All copper on 04](04-full.png) | ![Declared bus lanes on 04](04-buses.png) |
| **18** | ![All copper on 18](18-full.png) | ![Declared bus lanes on 18](18-buses.png) |
| **19** | ![All copper on 19](19-full.png) | ![Declared bus lanes on 19](19-buses.png) |
| **20** | ![All copper on 20](20-full.png) | ![Declared bus lanes on 20](20-buses.png) |
| **23** | ![All copper on 23](23-full.png) | ![Declared bus lanes on 23](23-buses.png) |
| **24** | ![All copper on 24](24-full.png) | ![Declared bus lanes on 24](24-buses.png) |
| **25** | ![All copper on 25](25-full.png) | ![Declared bus lanes on 25](25-buses.png) |
| **26** | ![All copper on 26](26-full.png) | ![Declared bus lanes on 26](26-buses.png) |
| **29** | ![All copper on 29](29-full.png) | ![Declared bus lanes on 29](29-buses.png) |
| **30** | ![All copper on 30](30-full.png) | ![Declared bus lanes on 30](30-buses.png) |
| **41** | ![All copper on 41](41-full.png) | ![Declared bus lanes on 41](41-buses.png) |
| **46** | ![All copper on 46](46-full.png) | ![Declared bus lanes on 46](46-buses.png) |
| **47** | ![All copper on 47](47-full.png) | ![Declared bus lanes on 47](47-buses.png) |
| **48** | ![All copper on 48](48-full.png) | ![Declared bus lanes on 48](48-buses.png) |
| **50** | ![All copper on 50](50-full.png) | ![Declared bus lanes on 50](50-buses.png) |
