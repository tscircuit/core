# AM3352 · [Bus Lanes #381](https://github.com/tscircuit/bus-lanes-solver/pull/381)

[Fresh base and head solves](https://github.com/tscircuit/bus-lanes-solver/actions/runs/50325136491) completed 11/11 placements with 517/517 signals and zero DRC findings on both revisions. All 161 fixed power dogbones per case stayed intact. The [full electrical measurements](validation.json) matched in every case. Both passed 23/23 bus skew, 33/33 pair skew and 33/33 shared-section spacing checks.

Each placement links to the verified layout. The table gives pad-to-pad planar lengths in mm including fixed fanouts. Bus skew follows byte 0, byte 1 and the optional address/control/clock group (0.635 mm limit). Pair skew follows the report order (0.127 mm limit). Values close to the limit may round to it. Spacing uses the benchmark's shared-section test.

| Placement | Signals | DRC | Bus skew | Pair skew | Spacing | Total mm | Solve time in seconds, 0.0.89 → #381 |
| --- | ---: | ---: | --- | --- | ---: | ---: | ---: |
| [control](control-solved.png) | 47/47 | 0 | 0.634999 / 0.634999 | 0.077868 / 0.126884 / 0.072830 | 3/3 | 1521.4 | 20.70 → 19.94 |
| [control-inner1](control-inner1-solved.png) | 47/47 | 0 | 0.635000 / 0.635000 | 0.048900 / 0.004720 / 0.030215 | 3/3 | 1725.7 | 925.75 → 919.51 |
| [right](right-solved.png) | 47/47 | 0 | 0.634999 / 0.634999 | 0.096047 / 0.121802 / 0.102644 | 3/3 | 1840.1 | 21.74 → 22.15 |
| [left](left-solved.png) | 47/47 | 0 | 0.634999 / 0.511146 | 0.010514 / 0.127000 / 0.105429 | 3/3 | 1915.1 | 20.33 → 20.41 |
| [above](above-solved.png) | 47/47 | 0 | 0.634999 / 0.634999 | 0.127000 / 0.127000 / 0.127000 | 3/3 | 2100.8 | 25.78 → 26.65 |
| [inner-layers](inner-layers-solved.png) | 47/47 | 0 | 0.634999 / 0.634999 | 0.077868 / 0.126884 / 0.127000 | 3/3 | 1611.2 | 32.18 → 32.67 |
| [inner-layers-right](inner-layers-right-solved.png) | 47/47 | 0 | 0.634999 / 0.634999 | 0.127000 / 0.127000 / 0.127000 | 3/3 | 2136.0 | 77.36 → 95.53 |
| [inner-layers-left](inner-layers-left-solved.png) | 47/47 | 0 | 0.634990 / 0.634989 | 0.126990 / 0.000000 / 0.105429 | 3/3 | 2057.5 | 131.12 → 143.29 |
| [inner-layers-above](inner-layers-above-solved.png) | 47/47 | 0 | 0.634999 / 0.634999 | 0.126915 / 0.127000 / 0.127000 | 3/3 | 2545.3 | 105.18 → 105.08 |
| [inner-layers-complete-ca](inner-layers-complete-ca-solved.png) | 47/47 | 0 | 0.634990 / 0.634992 / 0.634994 | 0.075359 / 0.000000 / 0.066384 | 3/3 | 2677.8 | 144.32 → 158.62 |
| [outer-layers](outer-layers-solved.png) | 47/47 | 0 | 0.634999 / 0.634999 | 0.127000 / 0.127000 / 0.127000 | 3/3 | 1743.3 | 598.12 → 630.29 |

Summed solve times were 2102.58 → 2174.13 s (+3.40%). Each placement ran once per revision on a shared Blacksmith 4-vCPU Ubuntu 24.04 x64 runner with Bun 1.4.0 and a 3,600 s limit per solve. The order alternated across samples. These measurements are sensitive to runner variance.

## Reproduction

The baseline and harness are `0e5cd6244f344a819a3c3adaf56c0d911ecf7b70`. The candidate is `ab96da6813eed2f99b1c37b0cc9491517633f377`. The [reviewed gallery](README.md) comes from the [earlier rendering check](https://github.com/tscircuit/core/actions/runs/50318696458). The images are retained for reference. The two fresh solves of each case agreed on iteration counts and reproduced all electrical measurements in the gallery. The new check only applies to planar banks rejected by the previous check.

```sh
bun base/scripts/pr-benchmark/run-pair.ts --sample "$SAMPLE" --timeout-seconds 3600 \
  --main base/lib/index.ts --pr head/lib/index.ts \
  --main-sha "$BASE_SHA" --pr-sha "$HEAD_SHA" --controller-sha "$BASE_SHA" \
  --output "results/$SAMPLE.json"
./base/benchmark.sh --worker "$SAMPLE" --timeout-seconds 3600 \
  --solver "$PWD/head/lib/index.ts" --routes-directory "$PWD/results/head/routes"
```
