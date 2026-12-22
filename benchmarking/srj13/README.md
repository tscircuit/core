# SRJ13 mixed routing samples

These two-layer boards use the placements, footprints and trace declarations from
[dataset-srj13](https://github.com/tscircuit/dataset-srj13/tree/9f15a6dec5423ccb231d6d23e63ed64cc946cbf7).
The original dataset has no bus declarations. The named traces and ordered
`<bus>` lists reproduce the groups used for the standalone Bus Lanes runs.
Only these traces select phase 0. The board sets `routeRemaining` so Core
routes the remaining connections even when there are more than 50,
including branches from bus pins and all power and ground nets.

| Example | Distinguishing feature | TSX traces | Electrical nets | Bus groups | Bus lines | Other routing requests |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| 04 | Fourteen buses and two large supply nets | 451 | 240 | 14 | 133 | 172 |
| 18 | Three banks sharing one 64-ball BGA | 383 | 160 | 12 | 83 | 171 |
| 19 | Fifteen buses and three exposed QFN pads | 389 | 230 | 15 | 136 | 124 |
| 20 | HDMI, including the 17-line J5 to U2 group | 367 | 221 | 15 | 138 | 104 |
| 23 | QFN and QFP banks with 17 bus groups | 438 | 222 | 17 | 141 | 149 |
| 24 | Twelve bus groups around QFP and LQFP banks | 338 | 195 | 12 | 113 | 105 |
| 25 | High branch count on shared pins | 572 | 226 | 12 | 126 | 279 |
| 26 | A 17-line bus turning into a BGA | 384 | 166 | 10 | 80 | 173 |
| 29 | Multiple bus branches on the same net | 452 | 216 | 16 | 137 | 160 |
| 30 | Eighteen bus groups with 134 other requests | 394 | 224 | 18 | 126 | 134 |
| 41 | Compact BGA with a 150-pin net | 431 | 66 | 1 | 17 | 143 |
| 46 | Compact BGA with a six-line bus | 284 | 64 | 1 | 6 | 75 |
| 47 | Dense BGA with a 17-line bus and many rail pins | 452 | 62 | 1 | 17 | 67 |
| 48 | Two buses with shared supply nets | 399 | 62 | 2 | 14 | 91 |
| 50 | Compact BGA with a 164-pin net | 407 | 66 | 1 | 17 | 90 |

A TSX trace can be a single pin-to-net leg. Core groups those legs into one
routing request per named net. Multiple point-to-point requests can also
belong to one electrical net.

Before routing, a netlist-only render confirmed every trace endpoint, physical
pad, electrical net and ordered bus membership. All 3,321 routing requests
matched the original PCB port IDs and positions to five decimal places in mm.
The QFN center pads use the footprint's `thermalpad` label for pin 21.
The MOSFET drain pad has both pin 2 and pin 4 as aliases.

## Running locally

Use a fresh output directory and a separate process for each board. The outer
timer also stops a solver that blocks the JavaScript event loop. On Linux, run
the following from the Core root with dependencies installed.

```sh
out=$(mktemp -d)
echo "$out"
for sample in 04 18 19 20 23 24 25 26 29 30 41 46 47 48 50; do
  timeout -k 2s 300s bun benchmarking/srj13/run.ts "$sample" "$out" > "$out/$sample.log" 2>&1
  status=$?
  echo "$sample routing exit $status"
  if [ "$status" -eq 0 ]; then
    bun benchmarking/srj13/verify.ts "$sample" "$out"
  fi
done
```

Each stage saves its incoming board, routing input and any completed output.
The final board is saved only after Core settles. Exit 124 indicates a timeout.
Core can settle with routing errors. The verifier checks each bus at handoff,
then checks connectivity and clearance again using only the exported board.
For these boards it also requires two vias per bus line, unchanged bus copper
and one physical drill at each via site. A missing board fails verification.
These samples run outside the regular Bun test suite.
