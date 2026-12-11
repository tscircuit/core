from pathlib import Path
p=Path("bus/lib/route-surface-bridge.ts")
s=p.read_text()
edits=[('    rows = Math.floor(rangeY / step) + 1,\n    size = columns * rows,\n    point = (cell: number): Point => ({\n      x: minX + (cell % columns) * step,\n      y: minY + Math.floor(cell / columns) * step,\n', '    rows = Math.floor(rangeY / step) + 1,\n    size = columns * rows,\n    points = new Array<Point | undefined>(size),\n    point = (cell: number): Point => (points[cell] ??= {\n      x: minX + (cell % columns) * step,\n      y: minY + Math.floor(cell / columns) * step,\n')]
for old,new in edits:
    assert s.count(old)==1
    s=s.replace(old,new)
p.write_text(s)
