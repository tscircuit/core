AM3352 completed routing gallery

All eleven samples freshly solve 47/47 signals with DRC and matching, preserving all 161 supplied power fanouts. [Paired final-source run](https://github.com/tscircuit/core/actions/runs/48531405970), Bus `cdeda2f`, and [validation records](validation.json). Budgets remain 3,600 seconds and the existing iteration limits.

| Outer-layer result | Before | After |
| --- | ---: | ---: |
| Fresh solve | 761.28 s | 526.78 s (31% faster) |
| Planar copper | 1,779.50 mm | 1,603.93 mm |
| Ordinary bends / vias | 1,394 / 261 | 761 / 247 |

| Before reference | Final fresh solve |
| --- | --- |
| ![Before](outer-layers-before.png) | ![After](outer-layers-solved.png) |

The before image comes from the previously accepted baseline run 48343295120 with the identical input SHA. Its 5,180,381 iterations, 1,779.50 mm copper, 1,394 bends and 261 vias match the fresh paired baseline above. The after image comes from the final paired run. Both are completed and validated routes. All ten other final images are byte-identical to the previously inspected gallery; the changed outer-layer image was inspected separately.

Timing limitation: four balanced inner-left runs per revision average 112.32 → 120.47 seconds (+7.3%) with identical copper and iterations. An identical-code control averages 119.21 → 118.26 seconds. These results do not establish a general speedup or timing invariance.

### above

![above](above-solved.png)

### control-inner1

![control-inner1](control-inner1-solved.png)

### control

![control](control-solved.png)

### inner-layers-above

![inner-layers-above](inner-layers-above-solved.png)

### inner-layers-complete-ca

![inner-layers-complete-ca](inner-layers-complete-ca-solved.png)

### inner-layers-left

![inner-layers-left](inner-layers-left-solved.png)

### inner-layers-right

![inner-layers-right](inner-layers-right-solved.png)

### inner-layers

![inner-layers](inner-layers-solved.png)

### left

![left](left-solved.png)

### outer-layers

![outer-layers](outer-layers-solved.png)

### right

![right](right-solved.png)

