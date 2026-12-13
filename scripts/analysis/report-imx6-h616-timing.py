from pathlib import Path
import json
rows=[]
for side in ['base','head','control-head','control-base']:
    row=json.loads((Path('../results')/side/'public.json').read_text())
    print('H616_FINAL_BALANCED:'+json.dumps({'side':side,**{k:row[k] for k in ['status','seconds','connected','requested','physicalFindings','copperHash','phases']}}))
    if 'head' in side:
        assert row['status']=='passed' and row['connected']==53 and row['physicalFindings']==0
        hard=[c for c in row['constraints'] if c.get('severity','error')=='error']
        assert len(hard)==9 and all(c['status']=='met' for c in hard)
    rows.append(row)
assert len({r['fixtureHash'] for r in rows})==1
