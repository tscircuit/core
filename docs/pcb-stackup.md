# Default PCB stackups

```tsx
<board layers={4} thickness={1.6} />
```

This board emits one `pcb_stackup` linked to its `pcb_board`. It uses the
same JLC04161H-3313 construction as `fabricatorPreset="jlcpcb_standard"`.
A plain `<board />` uses the two-layer 1.6 mm FR-4 construction.

Core keeps an imported stackup when present. Otherwise it uses the explicit
fabricator preset, defaulting to `jlcpcb_standard` for stackup lookup only.
The current JLCPCB presets share a construction table. Core matches layer
count, nominal thickness and material exactly, including on imported boards.
For an unsupported combination such as four layers at 1.4 mm, Core preserves
the board dimensions, omits the stackup and emits a
`source_property_ignored_warning` identifying the requested or default preset.

Previously, omitting the preset skipped this lookup. Consumers may now see
an extra element or warning. A generated stackup describes an assumed
construction. Circuit JSON currently has no field on `pcb_stackup` to
distinguish an assumed preset from an explicit selection. Keep the original
board props if that distinction matters. Fabricator DRC still requires an
explicit preset.
