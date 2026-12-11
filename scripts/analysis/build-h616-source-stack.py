import json
import subprocess
from pathlib import Path

root = Path.cwd()
packages = root / 'packages'
packages.mkdir(exist_ok=True)


def pin_dependency(repo, name, tarball):
    path = root / repo / 'package.json'
    package = json.loads(path.read_text())
    package['devDependencies'][name] = f'file:../packages/{tarball}'
    if name in package.get('overrides', {}):
        package['overrides'][name] = f'file:../packages/{tarball}'
    path.write_text(json.dumps(package, indent=2) + '\n')


for repo in ['circuit-json', 'props', 'checks', 'bus', 'benchmark']:
    path = root / repo
    if repo != 'benchmark':
        subprocess.run(['bun', 'install', '--backend', 'copyfile', '--ignore-scripts'], cwd=path, check=True)
        subprocess.run(['bun', 'run', 'build'], cwd=path, check=True)
    packed = subprocess.check_output(['npm', 'pack', '--ignore-scripts', '--json', '--pack-destination', str(packages)], cwd=path, text=True)
    report = json.loads(packed)[0]
    (packages / f'{repo}-pack.json').write_text(packed)
    name = report['name']
    tarball = report['filename']
    if repo == 'circuit-json':
        for consumer in ['props', 'checks', 'bus', 'core']:
            pin_dependency(consumer, name, tarball)
    else:
        pin_dependency('core', name, tarball)
    print(f'PACKED_SOURCE:{repo}:{name}:{tarball}', flush=True)
