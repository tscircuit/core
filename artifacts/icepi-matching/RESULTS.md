Retained Core mean API: 79fe1cb. New source integration: ae282e8 with Bus 100b72a and benchmark 8415df0. These are source/preview results, not a new verified published SDK baseline.

| Board | Before connected | After connected | Hard length checks before/after | DRC before/after | Main finding |
| --- | ---: | ---: | ---: | ---: | --- |
| butterstick | 55/55 | 55/55 | 5/14 → 5/14 | 0 / 0 | Complete copper; nine of14 hard length checks remain exceeded. |
| a13 | 96/96 | 96/96 | 1/6 → 1/6 | 0 / 0 | Complete copper; five of six hard length checks remain exceeded. |
| h616 | 53/53 | 53/53 | 9/9 → 9/9 | 0 / 0 | All 9 hard length checks and declared coupled paths pass; final pair completes on both revisions. |
| glider | 49/49 | 49/49 | 3/3 → 3/3 | 0 / 0 | All 3 hard length checks and declared coupled paths pass. |
| h3 | 0/53 | 0/53 | 0/9 → 0/9 | 0 / 0 | 120-second detailed-routing timeout on both revisions. |
| orangecrab | 50/50 | 50/50 | 10/10 → 10/10 | 0 / 0 | All 10 hard length checks met; declared coupled paths pass. |
| stmp157 | 0/74 | 0/74 | 0/0 → 0/0 | 0 / 0 | 120-second timeout on both revisions. |
| a64 | 0/77 | 0/77 | 0/14 → 0/14 | 0 / 0 | Native carrier routing fails on both revisions. |
| imx6 | 42/53 | 42/53 | 0/11 → 0/11 | 0 / 0 | Remaining11 signals fail static reachability on both revisions. |
| icepi | 50/50 | 50/50 | 5/9 → 5/9 | 0 / 0 | Existing request connects all signals but meets5/9 hard length checks. |

All ten unchanged requests preserve exactly the same complete copper records. Source-built Core, standalone Bus and bundled Fanout hashes were checked against the build proofs; base/head files are independent. Same common checks 0.0.285 validator, native fixtures, Bun 1.4.3 and 120-second per-board budget.

iCEPi complete public request:

- Connections 50/50; original hard length checks 9/9; all 3 declared controller-to-memory coupling paths met; physical/geometry findings 0.
- Runtime 20.636 → 39.591s and peakRSS 1215.3 → 1657.0MiB, comparing the existing request with the additional matching/coupling requirements. This is a functionality gain, not a speedup claim.
- The identical complete request fails on current Bus; the fixed source runtime completes with copper hash ca7d1d35cc9a89207386201b2537407c21b7f8e0b7c166f1ef5c3f326cfbc8b0.
- Conservative uncoupled lengths per leg: DQS0 4.124/4.145 mm; DQS1 6.382/6.447 mm; clock 2.445/2.556 mm, each declared limit 7.5 mm.
- Counting the clock termination branches too measures 7.725/5.638 mm; the entire electrical clock net does not meet 7.5 mm on both legs. The pair API declarations name the controller-to-memory paths.

H616 staged regression control 48980304925:46.802 → 44.298 sec, exactly identical SVG hash 75e06c27cd4c0c0147c64fb9ca66b5d5fc583b1008830c15787327fffdd79e8b. No snapshot update is needed.

All 11 AM3352 cases freshly pass on both revisions: 47/47 each, identical copper/validation/iterations. All 11 accepted PNGs were visually inspected. Required acceptance 48980210649; gallery 48980304897. Aggregate solve time 1795.002 →1803.145 sec (+0.45%); no speedup claim.
