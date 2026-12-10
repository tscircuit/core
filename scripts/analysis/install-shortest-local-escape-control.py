from pathlib import Path
import hashlib
p=Path('bus/node_modules/@tscircuit/fanout-solver/lib/route-local-signal-dogbones.ts')
s=p.read_text()
a="""        (a, b) =>
          getLocalViaSitePreference({"""
b="""        (a, b) => {
          const difference = distance(a.point, sourcePoint) - distance(b.point, sourcePoint)
          if (Math.abs(difference) > 1e-9) return difference
          return getLocalViaSitePreference({"""
assert s.count(a)==1
print('FANOUT_PREFERENCE_SOURCE_BEFORE:'+hashlib.sha256(s.encode()).hexdigest())
s=s.replace(a,b)
a="""          }),
      )
      if (choices[0])"""
b="""          })
        },
      )
      if (choices[0])"""
assert s.count(a)==1
s=s.replace(a,b)
p.write_text(s)
print('FANOUT_PREFERENCE_SOURCE_AFTER:'+hashlib.sha256(s.encode()).hexdigest())
