from pathlib import Path
import sys
mode=sys.argv[1];root=Path(sys.argv[2]);lib=root/'lib'
if mode in ['bounded_seed','bounded_seed_initial2','original_seed','original_seed_initial2']:
    p=lib/'plan-shared-pair-corridors.ts';s=p.read_text();assert s.count('proposalSteps = Infinity')==1;p.write_text(s.replace('proposalSteps = Infinity','proposalSteps = '+('6000' if mode.startswith('original_seed')else'60000')))
if mode in ['initial2','bounded_seed_initial2','original_seed_initial2']:
    p=lib/'negotiate-surface-routes.ts';s=p.read_text();assert s.count('softPenalty: INITIAL_SOFT_TRACE_PENALTY,')==1;p.write_text(s.replace('softPenalty: INITIAL_SOFT_TRACE_PENALTY,','softPenalty: 2,'))
print('STM32_REGRESSION_CONTROL',mode)
