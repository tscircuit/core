from pathlib import Path
p=Path('lib/negotiate-lanes.ts');s=p.read_text();needle='''          variant: visit - 1,
        })''';assert s.count(needle)==1;s=s.replace(needle,'''          variant: visit - 1,
          terminalLayers,
        })''');p.write_text(s)
p=Path('lib/coupled-pair-routing.ts');s=p.read_text();needle='''        boundedPackageHandoffs &&
        layers.some((availableLayer) => availableLayer !== layer),''';assert s.count(needle)==1;s=s.replace(needle,'''        layers.some((availableLayer) => availableLayer !== layer),''');p.write_text(s)
p=Path('lib/resite-uncoupled-pair-dogbones.ts');s=p.read_text().replace('Point, SimpleRouteJson, Terminal, Trace','Point, SimpleRouteJson, Terminal, Trace, ConnectionName');s=s.replace('  pair: Pair\n}): Generator<void, boolean>', '  pair: Pair\n  terminalLayers?: ReadonlyMap<ConnectionName, string[]>\n}): Generator<void, boolean>');s=s.replace('    variant: 0,\n  })','    variant: 0,\n    terminalLayers: params.terminalLayers,\n  })');s=s.replace('  dogboneOptions: DogboneOptions\n}', '  dogboneOptions: DogboneOptions\n  terminalLayers?: ReadonlyMap<ConnectionName, string[]>\n}');s=s.replace('input: pairInput, pair }','input: pairInput, pair, terminalLayers: params.terminalLayers }').replace('input: resitedInput, pair }','input: resitedInput, pair, terminalLayers: params.terminalLayers }');p.write_text(s)
p=Path('lib/bus-lanes-pipeline-solver.ts');s=p.read_text();needle='''        escapes: this.escapes,
        dogboneOptions,
      })''';assert s.count(needle)==1;s=s.replace(needle,'''        escapes: this.escapes,
        dogboneOptions,
        terminalLayers,
      })''');p.write_text(s)
