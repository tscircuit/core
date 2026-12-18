# AM3352 routing and length checks

[Bus Lanes #377](https://github.com/tscircuit/bus-lanes-solver/pull/377) compared main `5d770a8` with `3e33aca`. Both solved 11/11 placements and connected 517/517 signals. All 161 fixed power dogbones per placement were preserved. The full validation records match on every placement. Both passed 23/23 bus skew, 33/33 pair skew and 33/33 pair spacing checks. The checks include the fixed and newly routed signal copper.

The table shows the shared electrical measurements in mm. Bus skew is listed in byte 0, byte 1 and optional address/control/clock order (limit 0.635). Pair skew follows the [validation report](validation.json) order (limit 0.127). Some values round to the limit. Spacing uses the AM3352 shared-section gap check. It has a different definition from the Core benchmark's 7.5 mm uncoupled length allowance.

| Placement | Routed | DRC issues | Bus skew | Pair skew | Spacing | Planar length | Solve time, main → PR (s) |
| --- | ---: | ---: | --- | --- | ---: | ---: | ---: |
| [control](#control) | 47/47 | 0 | 0.634999 / 0.634999 | 0.077868 / 0.126884 / 0.072830 | 3/3 | 1521.4 | 21.41 → 20.85 |
| [control-inner1](#control-inner1) | 47/47 | 0 | 0.635000 / 0.635000 | 0.048900 / 0.004720 / 0.030215 | 3/3 | 1725.7 | 1139.63 → 938.19 |
| [right](#right) | 47/47 | 0 | 0.634999 / 0.634999 | 0.096047 / 0.121802 / 0.102644 | 3/3 | 1840.1 | 18.74 → 18.63 |
| [left](#left) | 47/47 | 0 | 0.634999 / 0.511146 | 0.010514 / 0.127000 / 0.105429 | 3/3 | 1915.1 | 22.52 → 22.41 |
| [above](#above) | 47/47 | 0 | 0.634999 / 0.634999 | 0.127000 / 0.127000 / 0.127000 | 3/3 | 2100.8 | 23.97 → 24.75 |
| [inner-layers](#inner-layers) | 47/47 | 0 | 0.634999 / 0.634999 | 0.077868 / 0.126884 / 0.127000 | 3/3 | 1611.2 | 32.57 → 30.38 |
| [inner-layers-right](#inner-layers-right) | 47/47 | 0 | 0.634999 / 0.634999 | 0.127000 / 0.127000 / 0.127000 | 3/3 | 2136.0 | 66.74 → 67.76 |
| [inner-layers-left](#inner-layers-left) | 47/47 | 0 | 0.634990 / 0.634989 | 0.126990 / 0.000000 / 0.105429 | 3/3 | 2057.5 | 139.92 → 131.40 |
| [inner-layers-above](#inner-layers-above) | 47/47 | 0 | 0.634999 / 0.634999 | 0.126915 / 0.127000 / 0.127000 | 3/3 | 2545.3 | 96.47 → 94.65 |
| [inner-layers-complete-ca](#inner-layers-complete-ca) | 47/47 | 0 | 0.634990 / 0.634992 / 0.634994 | 0.075359 / 0.000000 / 0.066384 | 3/3 | 2677.8 | 146.21 → 147.02 |
| [outer-layers](#outer-layers) | 47/47 | 0 | 0.634999 / 0.634999 | 0.127000 / 0.127000 / 0.127000 | 3/3 | 1743.3 | 569.05 → 590.56 |

Summed solver time was 2277.24 → 2086.61 seconds (-8.37%). Each pair ran once on the same Blacksmith x64 Ubuntu runner with Bun 1.4.0, a 3,600 s limit and the [base harness](https://github.com/tscircuit/bus-lanes-solver/actions/runs/50308838198). These single measurements do not establish a speedup.

The [completed renders](https://github.com/tscircuit/core/actions/runs/50301855773) were generated from `8d6e00d` before the final validation changes. That run found identical copper on main and the candidate. I checked each image, input hash and full validation record against the fresh final comparison above.

```sh
bun base/scripts/pr-benchmark/run-pair.ts --sample "$SAMPLE" --timeout-seconds 3600 \
  --main base/lib/index.ts --pr head/lib/index.ts \
  --main-sha "$BASE_SHA" --pr-sha "$HEAD_SHA" --controller-sha "$BASE_SHA" \
  --output "results/$SAMPLE.json"
./base/benchmark.sh --worker "$SAMPLE" --timeout-seconds 3600 \
  --solver "$PWD/head/lib/index.ts" --routes-directory "$PWD/results/head/routes"
```

### control

![AM3352 control routed layers](control-solved.png)

### control-inner1

![AM3352 control-inner1 routed layers](control-inner1-solved.png)

### right

![AM3352 right routed layers](right-solved.png)

### left

![AM3352 left routed layers](left-solved.png)

### above

![AM3352 above routed layers](above-solved.png)

### inner-layers

![AM3352 inner-layers routed layers](inner-layers-solved.png)

### inner-layers-right

![AM3352 inner-layers-right routed layers](inner-layers-right-solved.png)

### inner-layers-left

![AM3352 inner-layers-left routed layers](inner-layers-left-solved.png)

### inner-layers-above

![AM3352 inner-layers-above routed layers](inner-layers-above-solved.png)

### inner-layers-complete-ca

![AM3352 inner-layers-complete-ca routed layers](inner-layers-complete-ca-solved.png)

### outer-layers

![AM3352 outer-layers routed layers](outer-layers-solved.png)
