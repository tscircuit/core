import os,subprocess
from pathlib import Path
variant=os.environ['VARIANT']
repo=Path('../bus')
files=['lib/bus-lanes-pipeline-solver.ts','lib/negotiate-lanes.ts','lib/coupled-pair-routing.ts']
main={f:subprocess.check_output(['git','show','5a75e78788a06842d77c5180792c61532d8f4ca8:'+f],cwd=repo,text=True) for f in files}
head={f:(repo/f).read_text() for f in files}
for f in files:(repo/f).write_text(main[f])
if variant in ['exact','combined','first-only','second-only','retry-first']:
 p=repo/files[0];s=p.read_text().replace('      analyticFallback:\n        this.options.analyticFallback ||\n        (this.carrierStrategy.name === "native_fallback" &&\n          hasLengthConstraints(this.routingInput)),\n','');p.write_text(s)
 (repo/files[1]).write_text(main[files[1]].replace('  analyticFallback = false,','  analyticFallback = true,'))
if variant in ['layers','combined','first-only','second-only']:
 p=repo/files[0];p.write_text(head[files[0]])
 if variant=='layers':
  s=p.read_text().replace('      // Keep the aggregate pipeline budget.', '      analyticFallback: this.options.analyticFallback || (this.carrierStrategy.name === "native_fallback" && hasLengthConstraints(this.routingInput)),\n      // Keep the aggregate pipeline budget.',1);p.write_text(s)
 if variant=='first-only':
  s=p.read_text().replace('''              explicitlyAllowsCarrierLayer(
                this.routingInput,
                connection,
                layer,
              ),''','              this.routingInput.allowedLayers?.includes(layer),');p.write_text(s)
 if variant=='second-only':
  s=p.read_text().replace('''        explicitlyAllowsCarrierLayer(
          this.routingInput,
          connection,
          point.layer,
        ),''','        this.routingInput.allowedLayers?.includes(point.layer),');p.write_text(s)
if variant in ['handoffs','combined','first-only','second-only','retry-first']:
 (repo/files[2]).write_text(head[files[2]])
 subprocess.run(['git','apply','../analysis/scripts/analysis/h616-scoped-coupled.patch'],cwd=repo,check=True)
if variant=='retry-first':
 (repo/files[0]).write_text(main[files[0]])
 subprocess.run(['git','apply','../analysis/scripts/analysis/h616-retry-pipeline.patch'],cwd=repo,check=True)
