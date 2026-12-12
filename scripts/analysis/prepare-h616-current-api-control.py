import os
from pathlib import Path
root=Path('../bus/lib')
p=root/'negotiate-lanes.ts';s=p.read_text();old='''    if (
      !deferRetainedSelfClearance &&
      input.buses?.some((bus) => bus.skewReference)
    ) {''';assert s.count(old)==1;s=s.replace(old,'    if (!deferRetainedSelfClearance) {');p.write_text(s)
if os.environ['CONTROL'] in ['full_carriers','early_analytic']:
    p=root/'bus-lanes-pipeline-solver.ts';s=p.read_text();old='''      const available = supported.filter(
        (layer) =>
          this.carrierStrategy.name === "native_fallback" ||
          vias.every(
            (via) =>
              layer !== via.from_layer ||
              this.routingInput.allowedLayers?.includes(layer),
          ),
      )''';assert s.count(old)==1;s=s.replace(old,'      const available = supported');
    p.write_text(s)
if os.environ['CONTROL'] in ['early_analytic','analytic_only']:
    p=root/'bus-lanes-pipeline-solver.ts';s=p.read_text()
    old='''        (this.carrierStrategy.name === "native_fallback" &&
          hasLengthConstraints(this.routingInput))''';assert s.count(old)==1;s=s.replace(old,'        hasLengthConstraints(this.routingInput)')
    p.write_text(s)
