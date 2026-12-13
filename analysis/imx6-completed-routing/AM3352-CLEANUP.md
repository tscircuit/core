Fresh paired Main `2966eec` versus Bus `2d37175` on all 11 unchanged AM3352 cases; Blacksmith, 3600 seconds per sample/solver. Gate: https://github.com/tscircuit/bus-lanes-solver/actions/runs/49160407053 .

| Metric | Main | PR | Change |
| --- | ---: | ---: | ---: |
| Completion | 11/11 (100.0%) | 11/11 (100.0%) | 0.0 pp |
| Timeouts | 0 | 0 | 0 |
| Other failures | 0 | 0 | 0 |
| P50 time | 61.042 s | 60.921 s | -0.2% |
| P80 time | 132.967 s | 135.563 s | +2.0% |
| P90 time | 526.665 s | 424.952 s | -19.3% |
| P95 time | 650.800 s | 598.137 s | -8.1% |
| Metric | Main | PR | Change |
| --- | ---: | ---: | ---: |
| P50 time | 61.042 s | 60.921 s | -0.2% |
| P80 time | 132.967 s | 135.563 s | +2.0% |
| P90 time | 526.665 s | 424.952 s | -19.3% |
| P95 time | 650.800 s | 598.137 s | -8.1% |
| Sample | Main status / actual elapsed | PR status / actual elapsed | Completion |
| --- | --- | --- | --- |
| control | accepted (47/47 signals; DRC passed) · solve 19.904 s · wall 21.087 s | accepted (47/47 signals; DRC passed) · solve 19.723 s · wall 20.851 s | both accepted |
| control-inner1 | accepted (47/47 signals; DRC passed) · solve 774.935 s · wall 775.933 s | accepted (47/47 signals; DRC passed) · solve 771.322 s · wall 772.584 s | both accepted |
| right | accepted (47/47 signals; DRC passed) · solve 19.600 s · wall 21.220 s | accepted (47/47 signals; DRC passed) · solve 19.556 s · wall 21.064 s | both accepted |
| left | accepted (47/47 signals; DRC passed) · solve 19.391 s · wall 21.535 s | accepted (47/47 signals; DRC passed) · solve 19.125 s · wall 21.234 s | both accepted |
| above | accepted (47/47 signals; DRC passed) · solve 21.739 s · wall 23.402 s | accepted (47/47 signals; DRC passed) · solve 21.808 s · wall 23.359 s | both accepted |
| inner-layers | accepted (47/47 signals; DRC passed) · solve 32.073 s · wall 33.350 s | accepted (47/47 signals; DRC passed) · solve 32.441 s · wall 33.794 s | both accepted |
| inner-layers-right | accepted (47/47 signals; DRC passed) · solve 61.042 s · wall 62.151 s | accepted (47/47 signals; DRC passed) · solve 60.921 s · wall 62.040 s | both accepted |
| inner-layers-left | accepted (47/47 signals; DRC passed) · solve 126.135 s · wall 128.847 s | accepted (47/47 signals; DRC passed) · solve 125.252 s · wall 127.777 s | both accepted |
| inner-layers-above | accepted (47/47 signals; DRC passed) · solve 92.749 s · wall 95.041 s | accepted (47/47 signals; DRC passed) · solve 91.883 s · wall 94.050 s | both accepted |
| inner-layers-complete-ca | accepted (47/47 signals; DRC passed) · solve 132.967 s · wall 139.223 s | accepted (47/47 signals; DRC passed) · solve 135.563 s · wall 141.266 s | both accepted |
| outer-layers | accepted (47/47 signals; DRC passed) · solve 526.665 s · wall 527.923 s | accepted (47/47 signals; DRC passed) · solve 424.952 s · wall 426.035 s | both accepted |
| Sample | Main buses | PR buses | Main pairs | PR pairs |
| --- | --- | --- | --- | --- |
| control | DDR&#95;BYTE0: 0.6350 / 0.6350<br>DDR&#95;BYTE1: 0.6350 / 0.6350 | DDR&#95;BYTE0: 0.6350 / 0.6350<br>DDR&#95;BYTE1: 0.6350 / 0.6350 | pair&#95;0: 0.0779 / 0.1270<br>pair&#95;1: 0.1269 / 0.1270<br>pair&#95;2: 0.0728 / 0.1270 | pair&#95;0: 0.0779 / 0.1270<br>pair&#95;1: 0.1269 / 0.1270<br>pair&#95;2: 0.0728 / 0.1270 |
| control-inner1 | DDR&#95;BYTE0: 0.6350 / 0.6350<br>DDR&#95;BYTE1: 0.6350 / 0.6350 | DDR&#95;BYTE0: 0.6350 / 0.6350<br>DDR&#95;BYTE1: 0.6350 / 0.6350 | pair&#95;0: 0.0489 / 0.1270<br>pair&#95;1: 0.0047 / 0.1270<br>pair&#95;2: 0.0302 / 0.1270 | pair&#95;0: 0.0489 / 0.1270<br>pair&#95;1: 0.0047 / 0.1270<br>pair&#95;2: 0.0302 / 0.1270 |
| right | DDR&#95;BYTE0: 0.6350 / 0.6350<br>DDR&#95;BYTE1: 0.6350 / 0.6350 | DDR&#95;BYTE0: 0.6350 / 0.6350<br>DDR&#95;BYTE1: 0.6350 / 0.6350 | pair&#95;0: 0.0960 / 0.1270<br>pair&#95;1: 0.1218 / 0.1270<br>pair&#95;2: 0.1026 / 0.1270 | pair&#95;0: 0.0960 / 0.1270<br>pair&#95;1: 0.1218 / 0.1270<br>pair&#95;2: 0.1026 / 0.1270 |
| left | DDR&#95;BYTE0: 0.6350 / 0.6350<br>DDR&#95;BYTE1: 0.5111 / 0.6350 | DDR&#95;BYTE0: 0.6350 / 0.6350<br>DDR&#95;BYTE1: 0.5111 / 0.6350 | pair&#95;0: 0.0105 / 0.1270<br>pair&#95;1: 0.1270 / 0.1270<br>pair&#95;2: 0.1054 / 0.1270 | pair&#95;0: 0.0105 / 0.1270<br>pair&#95;1: 0.1270 / 0.1270<br>pair&#95;2: 0.1054 / 0.1270 |
| above | DDR&#95;BYTE0: 0.6350 / 0.6350<br>DDR&#95;BYTE1: 0.6350 / 0.6350 | DDR&#95;BYTE0: 0.6350 / 0.6350<br>DDR&#95;BYTE1: 0.6350 / 0.6350 | pair&#95;0: 0.1270 / 0.1270<br>pair&#95;1: 0.1270 / 0.1270<br>pair&#95;2: 0.1270 / 0.1270 | pair&#95;0: 0.1270 / 0.1270<br>pair&#95;1: 0.1270 / 0.1270<br>pair&#95;2: 0.1270 / 0.1270 |
| inner-layers | DDR&#95;BYTE0: 0.6350 / 0.6350<br>DDR&#95;BYTE1: 0.6350 / 0.6350 | DDR&#95;BYTE0: 0.6350 / 0.6350<br>DDR&#95;BYTE1: 0.6350 / 0.6350 | pair&#95;0: 0.0779 / 0.1270<br>pair&#95;1: 0.1269 / 0.1270<br>pair&#95;2: 0.1270 / 0.1270 | pair&#95;0: 0.0779 / 0.1270<br>pair&#95;1: 0.1269 / 0.1270<br>pair&#95;2: 0.1270 / 0.1270 |
| inner-layers-right | DDR&#95;BYTE0: 0.6350 / 0.6350<br>DDR&#95;BYTE1: 0.6350 / 0.6350 | DDR&#95;BYTE0: 0.6350 / 0.6350<br>DDR&#95;BYTE1: 0.6350 / 0.6350 | pair&#95;0: 0.1270 / 0.1270<br>pair&#95;1: 0.1270 / 0.1270<br>pair&#95;2: 0.1270 / 0.1270 | pair&#95;0: 0.1270 / 0.1270<br>pair&#95;1: 0.1270 / 0.1270<br>pair&#95;2: 0.1270 / 0.1270 |
| inner-layers-left | DDR&#95;BYTE0: 0.6350 / 0.6350<br>DDR&#95;BYTE1: 0.6350 / 0.6350 | DDR&#95;BYTE0: 0.6350 / 0.6350<br>DDR&#95;BYTE1: 0.6350 / 0.6350 | pair&#95;0: 0.1270 / 0.1270<br>pair&#95;1: 0.0000 / 0.1270<br>pair&#95;2: 0.1054 / 0.1270 | pair&#95;0: 0.1270 / 0.1270<br>pair&#95;1: 0.0000 / 0.1270<br>pair&#95;2: 0.1054 / 0.1270 |
| inner-layers-above | DDR&#95;BYTE0: 0.6350 / 0.6350<br>DDR&#95;BYTE1: 0.6350 / 0.6350 | DDR&#95;BYTE0: 0.6350 / 0.6350<br>DDR&#95;BYTE1: 0.6350 / 0.6350 | pair&#95;0: 0.1269 / 0.1270<br>pair&#95;1: 0.1270 / 0.1270<br>pair&#95;2: 0.1270 / 0.1270 | pair&#95;0: 0.1269 / 0.1270<br>pair&#95;1: 0.1270 / 0.1270<br>pair&#95;2: 0.1270 / 0.1270 |
| inner-layers-complete-ca | DDR&#95;BYTE0: 0.6350 / 0.6350<br>DDR&#95;BYTE1: 0.6350 / 0.6350<br>DDR&#95;ADDR&#95;CTRL&#95;CK: 0.6350 / 0.6350 | DDR&#95;BYTE0: 0.6350 / 0.6350<br>DDR&#95;BYTE1: 0.6350 / 0.6350<br>DDR&#95;ADDR&#95;CTRL&#95;CK: 0.6350 / 0.6350 | pair&#95;0: 0.0754 / 0.1270<br>pair&#95;1: 0.0000 / 0.1270<br>pair&#95;2: 0.0664 / 0.1270 | pair&#95;0: 0.0754 / 0.1270<br>pair&#95;1: 0.0000 / 0.1270<br>pair&#95;2: 0.0664 / 0.1270 |
| outer-layers | DDR&#95;BYTE0: 0.6350 / 0.6350<br>DDR&#95;BYTE1: 0.6350 / 0.6350 | DDR&#95;BYTE0: 0.6350 / 0.6350<br>DDR&#95;BYTE1: 0.6350 / 0.6350 | pair&#95;0: 0.0075 / 0.1270<br>pair&#95;1: 0.1270 / 0.1270<br>pair&#95;2: 0.1270 / 0.1270 | pair&#95;0: 0.0075 / 0.1270<br>pair&#95;1: 0.1270 / 0.1270<br>pair&#95;2: 0.1270 / 0.1270 |
| Sample | Main input | PR input |
| --- | --- | --- |
| control | b7a4e9d09a22fe0ed131a544548b14eef20fbf4e88b6dc6ffaa11ca44e6bfe59 | b7a4e9d09a22fe0ed131a544548b14eef20fbf4e88b6dc6ffaa11ca44e6bfe59 |
| control-inner1 | 14b5b318540ce7bac367cf22338abd7f9fffd2f7ce6c2a12f903116f50ca9bde | 14b5b318540ce7bac367cf22338abd7f9fffd2f7ce6c2a12f903116f50ca9bde |
| right | 78c22c8d818ee2c2abe2eec9c6b6e408161a9d0eaf09afbafc3242e71e8f5778 | 78c22c8d818ee2c2abe2eec9c6b6e408161a9d0eaf09afbafc3242e71e8f5778 |
| left | 6042ca0f0889a983a6ccf8f929a6a46b18cc57134e1b9f3b49c19063b936caa5 | 6042ca0f0889a983a6ccf8f929a6a46b18cc57134e1b9f3b49c19063b936caa5 |
| above | 20fc884f08accd368e4ce049ab3fc180a1926f425787a504dbc4040f651bfa69 | 20fc884f08accd368e4ce049ab3fc180a1926f425787a504dbc4040f651bfa69 |
| inner-layers | 1b91e6c5207e4b7e132aa5ac246e94777f926c7beab8675adf0356634b8280ad | 1b91e6c5207e4b7e132aa5ac246e94777f926c7beab8675adf0356634b8280ad |
| inner-layers-right | 2eaf3dedcd84fbfed10262f4d4c99370a0ca00a7a060f87b7a1cdcba9de37a8e | 2eaf3dedcd84fbfed10262f4d4c99370a0ca00a7a060f87b7a1cdcba9de37a8e |
| inner-layers-left | 1c3db8ee018bc90df7fbbb0c198c42efcc0ca948a6a213338650cf81a51f7ab2 | 1c3db8ee018bc90df7fbbb0c198c42efcc0ca948a6a213338650cf81a51f7ab2 |
| inner-layers-above | 68a86ef74f8ec9628954e909464c009d98fb2c902a6376e20b3a32d4b5cff555 | 68a86ef74f8ec9628954e909464c009d98fb2c902a6376e20b3a32d4b5cff555 |
| inner-layers-complete-ca | a6def279fa2d3356a66ee94b1760a76eebb6c6d8e605005ce5903bd2fbca8776 | a6def279fa2d3356a66ee94b1760a76eebb6c6d8e605005ce5903bd2fbca8776 |
| outer-layers | de3fd915f3c7d8c9bf4fd3c9b197596ba5e08c1be328f9c5223d7ab78736588f | de3fd915f3c7d8c9bf4fd3c9b197596ba5e08c1be328f9c5223d7ab78736588f |
