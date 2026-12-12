All11 AM3352 cases freshly solved at both base7394df83c2194fb27d32df52baf5aa8b1845e138 and head100b72a24d99bb80b64f586486a1fdfe2c0d3f52. Every case has47/47 signals, complete DRC/matching/coupling validation, unchanged161 fixed power dogbones, and identical copper, validation reports and iteration counts. All11 completed images were visually inspected.

Fresh source solves: [gallery capture run48980304897](https://github.com/tscircuit/core/actions/runs/48980304897). Independent required acceptance: [11/11 run48980210649](https://github.com/tscircuit/bus-lanes-solver/actions/runs/48980210649). Raw paired metrics: [paired-results.json](paired-results.json).

Same trusted main harness and fixtures, Blacksmith8vCPU Linux, Bun1.4.3,3600seconds per revision/case, copyfile dependency installs, one worker per case, balancedbase-head/head-base order. The gallery revalidates the retained outputs of these fresh solves; it is not counted as another fresh solve.

| Accepted image | Signals both | Max bus skew, mm (both) | Max pair skew, mm (both) | Solve seconds base → head | Iterations (both) |
| --- | ---: | ---: | ---: | ---: | ---: |
| [control](control-solved.png) | 47/47 | 0.634999 | 0.126884 | 17.868 → 17.905 | 50026 |
| [control-inner1](control-inner1-solved.png) | 47/47 | 0.635000 | 0.048900 | 789.233 → 788.540 | 130695 |
| [right](right-solved.png) | 47/47 | 0.634999 | 0.121802 | 18.221 → 18.167 | 50037 |
| [left](left-solved.png) | 47/47 | 0.634999 | 0.127000 | 19.252 → 19.345 | 82820 |
| [above](above-solved.png) | 47/47 | 0.634999 | 0.127000 | 23.847 → 23.380 | 101425 |
| [inner-layers](inner-layers-solved.png) | 47/47 | 0.634999 | 0.127000 | 27.125 → 27.186 | 123306 |
| [inner-layers-right](inner-layers-right-solved.png) | 47/47 | 0.634999 | 0.127000 | 55.067 → 55.008 | 159780 |
| [inner-layers-left](inner-layers-left-solved.png) | 47/47 | 0.634990 | 0.126990 | 106.949 → 113.268 | 246073 |
| [inner-layers-above](inner-layers-above-solved.png) | 47/47 | 0.634999 | 0.127000 | 96.839 → 91.603 | 322859 |
| [inner-layers-complete-ca](inner-layers-complete-ca-solved.png) | 47/47 | 0.634994 | 0.075359 | 154.951 → 162.682 | 72631 |
| [outer-layers](outer-layers-solved.png) | 47/47 | 0.634999 | 0.127000 | 485.648 → 486.061 | 3846615 |

Total solve time 1795.002 → 1803.145seconds (+0.45%). Single paired measurements vary per case; this is not a speedup claim. Matching/coupling, output quality and fixed copper are identical.
