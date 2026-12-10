from pathlib import Path
p=Path('bus/lib/route-multi-terminal-buses.ts');s=p.read_text();a='      const solver = new BusLanesPipelineSolver(request, options)';b='''      const solver = new BusLanesPipelineSolver(request, {
        ...options,
        reserveEscapeSites: false,
      })''';assert s.count(a)==1;p.write_text(s.replace(a,b))
p=Path('bus/lib/prepare-multi-terminal-fanouts.ts');s=p.read_text();a='      options,\n    )\n    while (!solver.solved';b='      { ...options, reserveEscapeSites: false },\n    )\n    while (!solver.solved';assert s.count(a)==1;p.write_text(s.replace(a,b))
