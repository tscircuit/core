# ABB-Welcome gateway bus interface

- Upstream: https://github.com/fquinto/abb-welcome-gateway
- Upstream path: `legacy/tscircuit/index.circuit.tsx` and `legacy/tscircuit/imports/*`
- Commit: `9ae1c74363e5067274127f6900f103ac31d855ce`
- License: CERN-OHL-W-2.0; see `LICENSE`

Upstream board source used as a regression fixture. Its bus polyfuse `F2` uses
`currentRating="0.5A"` without `voltageRating`.
