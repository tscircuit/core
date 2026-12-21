# SRJ13 routing review

[Core #6328](https://github.com/tscircuit/core/pull/6328) routes 844 declared bus lanes followed by 1,308 ordinary requests. The second stage preserves the bus copper. The plots show only completed boards. The previous stack completed six boards. The current one completed all ten, including a repeat of board 41. Red is top copper, blue is bottom copper, gold rings mark bus vias and pink rings mark other vias.

| Board | Previous | Stack | Bus lanes | Other | Vias | DRC | Seconds | Peak MiB | Copper |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| 04 | Timeout | 305/305 | 133 | 172 | 997 | 0 | 281.1 | 2742 | [Full](04-full.png) · [Buses](04-buses.png) |
| 19 | 136/260 | 260/260 | 136 | 124 | 708 | 0 | 189.4 | 2223 | [Full](19-full.png) · [Buses](19-buses.png) |
| 24 | 218/218 | 218/218 | 113 | 105 | 557 | 0 | 116.6 | 2149 | [Full](24-full.png) · [Buses](24-buses.png) |
| 41 | Timeout | 160/160 | 17 | 143 | 934 | 0 | 247.9 | 1492 | [Full](41-full.png) · [Buses](41-buses.png) |
| 50 | 17/107 | 107/107 | 17 | 90 | 599 | 0 | 121.7 | 1523 | [Full](50-full.png) · [Buses](50-buses.png) |
| 20 | 242/242 | 242/242 | 138 | 104 | 602 | 0 | 293.3 | 2095 | [Full](20-full.png) · [Buses](20-buses.png) |
| 23 | 290/290 | 290/290 | 141 | 149 | 912 | 0 | 232.1 | 2496 | [Full](23-full.png) · [Buses](23-buses.png) |
| 25 | 405/405 | 405/405 | 126 | 279 | 1598 | 0 | 292.6 | 2436 | [Full](25-full.png) · [Buses](25-buses.png) |
| 46 | 81/81 | 81/81 | 6 | 75 | 211 | 0 | 92.4 | 1172 | [Full](46-full.png) · [Buses](46-buses.png) |
| 47 | 84/84 | 84/84 | 17 | 67 | 456 | 0 | 179.5 | 1643 | [Full](47-full.png) · [Buses](47-buses.png) |

The previous stack used Bus Lanes `6b8a753` and autorouter `f1ebe5ee`. The new stack uses Bus Lanes `aaf26ff` and autorouter `fa040bc`. Boards 20, 23, 25 and 46 use the last verified results for the previous stack. Boards 04, 19, 24, 41, 47 and 50 ran on both revisions. The bus inputs matched byte for byte. Wherever both runs reached Pipeline9, their remaining requests matched too. A timeout records an unfinished routing process at 300 seconds.

## Where the changes apply

| 04 · Pad corner | 50 · Bus landing | 41 · Shared terminal |
| --- | --- | --- |
| ![Track clearing the right pad](04-detail.png) | ![Aligned via rows](50-detail.png) | ![Two branch endpoints](41-detail.png) |
| The highlighted trace clears the pad by 0.104 mm against a 0.100 mm minimum. | Seventeen lanes share the same transition rows. Other traces are dimmed. | Both highlighted branches end on the same pad at the white dot. |

## Board 47

On the same inputs, both revisions connected all 84 requests. The new version used 456 vias instead of 480, with 3,246 mm of planar copper compared with 3,299 mm. All 17 bus lanes were unchanged.

| Previous stack | Current stack |
| --- | --- |
| ![Previous board 47](47-previous.png) | ![Current board 47](47-full.png) |

The first comparison ran under different loads and took 124.1 s on the previous stack and 179.5 s on this stack. Starting both together on the same host gave 132.6 s and 126.2 s respectively. Both repeats reproduced their original boards byte for byte.

## Verification

These are local source builds with Bun 1.4.3. Some boards ran concurrently. Each routing process had 300 seconds, with separate copper validation. Sample 41 reached the limit under concurrent load and passed on a separate repeat. Both attempts are recorded. These timings describe individual runs. The samples have no skew or coupling constraints.

[TSX and run instructions](https://github.com/tscircuit/core/tree/8a00c12b4300d1bfc5e5663981906c93aa805f0a/benchmarking/srj13) · [Input hashes, builds and checks](verification.json) · [Original boards](https://github.com/tscircuit/dataset-srj13/tree/9f15a6dec5423ccb231d6d23e63ed64cc946cbf7)
