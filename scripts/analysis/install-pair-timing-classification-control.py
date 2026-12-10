from pathlib import Path
p=Path('bus/lib/route-fresh-surface-buses.ts');s=p.read_text()
a='''  for (const pair of native.differentialPairs ?? [])
    if (pair.connectionNames.some((name) => timingNames.has(name)))
      for (const name of pair.connectionNames) timingNames.add(name)'''
b='''  for (const pair of native.differentialPairs ?? [])
    for (const name of pair.connectionNames) timingNames.add(name)'''
assert s.count(a)==1;p.write_text(s.replace(a,b))
