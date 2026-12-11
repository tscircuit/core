import json
from pathlib import Path
packages=Path('../packages').resolve()
base={'tscircuit':'0.0.3339','@tscircuit/core':'0.0.2526','@tscircuit/capacity-autorouter':'0.0.1176','@tscircuit/bus-lanes-solver':'https://jscdn.tscircuit.com/@tscircuit/bus-lanes-solver/0.0.79.tgz','@tscircuit/fanout-solver':'0.0.108','@tscircuit/checks':'0.0.285','@tscircuit/props':'0.0.751','circuit-json':'0.0.567','@tscircuit/core-ddr-benchmark':'github:ShiboSoftwareDev/core-ddr-benchmark#02a2dee87536092d61312265bdd9c51f575a30e4'}
for side in ['base','head','control']:
    root=Path('.runtime')/side;root.mkdir(parents=True,exist_ok=True)
    deps=dict(base)
    if side!='base':
        for repo in ['circuit-json','props','checks','bus','benchmark','core']:
            folder=packages/'control' if side=='control' and repo=='core' else packages
            report=json.loads((folder/f'{repo}-pack.json').read_text())[0]
            deps[report['name']]='file:'+str(folder/report['filename'])
        if side=='control':deps['@tscircuit/bus-lanes-solver']=base['@tscircuit/bus-lanes-solver']
    (root/'package.json').write_text(json.dumps({'private':True,'type':'module','dependencies':deps},indent=2)+'\n')
    export='tscircuit' if side=='base' else '@tscircuit/core'
    (root/'index.ts').write_text(f'export {{ RootCircuit }} from "{export}"\n')
    (root/'tsconfig.json').write_text(json.dumps({'compilerOptions':{'jsx':'react-jsx','module':'ESNext','moduleResolution':'Bundler','target':'ESNext'}}))
