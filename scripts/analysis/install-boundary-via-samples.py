from pathlib import Path

path = Path("autorouter/lib/autorouter-pipelines/AutoroutingPipeline9_PreloadedTraceGraph/createViaSiteSampler.ts")
source = path.read_text()
replacements = {
    "x: minX + ((column + 0.5) * node.width) / columns,":
        "x: minX + (columns === 1 ? 0.5 : column / (columns - 1)) * node.width,",
    "y: minY + ((row + 0.5) * node.height) / rows,":
        "y: minY + (rows === 1 ? 0.5 : row / (rows - 1)) * node.height,",
}
for before, after in replacements.items():
    assert source.count(before) == 1
    source = source.replace(before, after)
path.write_text(source)
