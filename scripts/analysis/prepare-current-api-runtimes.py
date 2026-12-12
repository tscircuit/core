import json,os
from pathlib import Path
mode=os.environ['MODE']
benchmark='02a2dee87536092d61312265bdd9c51f575a30e4' if mode=='published' else '9c744759abe864ba70ac28fe5352c6895f733f87'
for side in ['base','head','validator']:
    root=Path('.runtime')/side;root.mkdir(parents=True,exist_ok=True)
    deps={'tscircuit':'0.0.3342','@tscircuit/capacity-autorouter':'0.0.1176','@tscircuit/fanout-solver':'0.0.108','@tscircuit/checks':'0.0.285','@tscircuit/props':'0.0.754','circuit-json':'0.0.570','circuit-to-svg':'0.0.463','@tscircuit/core-ddr-benchmark':'github:ShiboSoftwareDev/core-ddr-benchmark#'+benchmark,'@tscircuit/bus-lanes-solver':'https://jscdn.tscircuit.com/@tscircuit/bus-lanes-solver/0.0.80.tgz'}
    if mode=='published':
        deps['tscircuit']='0.0.3339' if side=='base' else '0.0.3342'
        deps['@tscircuit/core']='0.0.2526' if side=='base' else '0.0.2528'
        deps['@tscircuit/bus-lanes-solver']='https://jscdn.tscircuit.com/@tscircuit/bus-lanes-solver/0.0.79.tgz'
    elif side!='validator':
        folder=Path('../packages')/side
        report=json.loads((folder/'core-pack.json').read_text())[0]
        deps['@tscircuit/core']='file:'+str((folder/report['filename']).resolve())
        if (folder/'proof.json').exists():
            busSource=json.loads((folder/'proof.json').read_text())['busSource']
            if not busSource.startswith('published'):deps['@tscircuit/bus-lanes-solver']='https://pkg.pr.new/tscircuit/bus-lanes-solver/@tscircuit/bus-lanes-solver@'+busSource[:7]
    else:deps['@tscircuit/core']='0.0.2528'
    (root/'package.json').write_text(json.dumps({'private':True,'type':'module','dependencies':deps},indent=2)+'\n')
    (root/'index.ts').write_text('export { RootCircuit } from "@tscircuit/core"\n')
    (root/'tsconfig.json').write_text(json.dumps({'compilerOptions':{'jsx':'react-jsx','module':'ESNext','moduleResolution':'Bundler','target':'ESNext'}}))
