import collections
import json
import os
import sys
from pathlib import Path


def via_footprint(via):
    return (
        round(via['x'], 6),
        round(via['y'], 6),
        tuple(sorted(via.get('layers') or [via['from_layer'], via['to_layer']])),
    )


root = Path(sys.argv[1])
report = json.loads((root / 'public.json').read_text())
expected_hash = os.getenv('EXPECTED_COPPER_HASH')
if expected_hash:
    assert report['copperHash'] == expected_hash, report['copperHash']
    assert report['connected'] == report['requested'] == 74
    assert report['physicalFindings'] == report['geometryErrors'] == 0
board = root / 'stmp157'
elements = json.loads((board / 'circuit.json').read_text())
phase = json.loads((board / 'phase-2-start.srj.json').read_text())
source_owners = {}
for element in elements:
    if element['type'] == 'source_trace':
        source_owners[element['source_trace_id']] = element
    if element['type'] == 'source_net':
        source_owners[element['source_net_id']] = element

vias = collections.defaultdict(list)
for element in elements:
    if element['type'] == 'pcb_via':
        vias[element.get('pcb_trace_id')].append(element)

traces = [element for element in elements if element['type'] == 'pcb_trace']
trace_footprints = {}
trace_rows = []
for trace in traces:
    trace_id = trace['pcb_trace_id']
    owner = trace.get('source_trace_id') or trace.get('connection_name')
    source = source_owners.get(owner, {})
    actual_vias = vias.get(trace_id, [])
    trace_footprints[trace_id] = {via_footprint(via) for via in actual_vias}
    trace_rows.append({
        'pcbTrace': trace_id,
        'signalId': owner,
        'signal': source.get('name') or source.get('display_name') or owner,
        'netKey': source.get('subcircuit_connectivity_map_key') or trace.get('subcircuit_connectivity_map_key'),
        'viaRecords': len(actual_vias),
        'vias': len(trace_footprints[trace_id]),
        'routeViaPoints': sum(point['route_type'] == 'via' for point in trace['route']),
    })

all_footprints = {via_footprint(via) for records in vias.values() for via in records}
source_bus_rows = []
bus_footprints = set()
for bus in (element for element in elements if element['type'] == 'source_bus'):
    members = set(bus['source_trace_ids'])
    net_keys = {source_owners.get(member, {}).get('subcircuit_connectivity_map_key') for member in members} - {None}
    rows = [row for row in trace_rows if row['signalId'] in members or (row['netKey'] in net_keys and str(row['signalId']).startswith('source_net_'))]
    footprints = set().union(*(trace_footprints[row['pcbTrace']] for row in rows))
    bus_footprints.update(footprints)
    source_bus_rows.append({'bus': bus['name'], 'kind': bus.get('ftype') or bus.get('source_bus_type'), 'memberCount': len(members), 'pcbTraces': len(rows), 'vias': len(footprints), 'traceIds': [row['pcbTrace'] for row in rows]})

phase_vias = [point for trace in phase['traces'] for point in trace['route'] if point['route_type'] == 'via']
phase_via_centres = {(round(via['x'], 6), round(via['y'], 6)) for via in phase_vias}
final_via_centres = {footprint[:2] for footprint in all_footprints}
signals = {}
for row in trace_rows:
    signal_id = row['signalId']
    signal = signals.setdefault(signal_id, {'id': signal_id, 'name': row['signal'], 'pcbTraces': 0, 'vias': set()})
    signal['pcbTraces'] += 1
    signal['vias'].update(trace_footprints[row['pcbTrace']])
for signal in signals.values():
    signal['vias'] = len(signal['vias'])

result = {
    'copperHash': report['copperHash'],
    'connected': report['connected'],
    'pcbTraces': len(traces),
    'viaRecords': sum(map(len, vias.values())),
    'physicalVias': len(all_footprints),
    'distinctViaCentres': len(final_via_centres),
    'finalViaCentresSharedWithBusPhase': len(final_via_centres & phase_via_centres),
    'busPhaseViaPoints': len(phase_vias),
    'busPhaseViaCentres': len(phase_via_centres),
    'viaCentresAddedAfterBusPhase': len(final_via_centres - phase_via_centres),
    'viaCentresRemovedAfterBusPhase': len(phase_via_centres - final_via_centres),
    'viasOnAuthoredBusMembers': len(bus_footprints),
    'unassignedVias': len(all_footprints - set().union(*trace_footprints.values())),
    'traceViaHistogram': dict(sorted(collections.Counter(row['vias'] for row in trace_rows).items())),
    'authoredBusesAndPairs': source_bus_rows,
    'signals': list(signals.values()),
    'pcbTraceCounts': trace_rows,
}
print('STM32_VIA_REPORT:' + json.dumps(result, separators=(',', ':')))
