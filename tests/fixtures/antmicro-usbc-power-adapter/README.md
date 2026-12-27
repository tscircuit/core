# Antmicro USB-C Power Delivery adapter (USB PD sheet)

- Upstream: https://github.com/antmicro/usb-c-power-adapter
- Revision: 1.1.2 (2025-06-24)
- Commit: `4d3e9e289a294f7953bf48dde6c96af8327a0611`
- License: Apache-2.0 (Copyright Antmicro); see `LICENSE`

`usb-pd-sheet.tsx` converts the upstream `usb_pd.kicad_sch` sheet (43
components) from the KiCad PCB netlist output of `kicad-to-circuit-json`. The
nine pins that the netlist marks unconnected use empty connection targets.
PCB graphics are omitted.
