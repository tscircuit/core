import json,collections
from pathlib import Path
profiles=list(Path("profile").glob("*.cpuprofile"))
if not profiles: raise Exception("No CPU profile captured; no profiling conclusion")
for file in profiles:
 p=json.loads(file.read_text());counts=collections.Counter(p.get("samples",[]));byName=collections.Counter();detail={}
 for node in p["nodes"]:
  frame=node["callFrame"];key=(frame.get("functionName"),frame.get("url"),frame.get("lineNumber"))
  byName[key]+=counts[node["id"]];detail[key]=frame
 rows=[{"samples":count,**detail[key]} for key,count in byName.most_common(45)]
 print("H616_BUS_CPU_PROFILE:"+json.dumps({"sampleCount":sum(counts.values()),"top":rows}))
 Path("profile/cpu-summary.json").write_text(json.dumps(rows,indent=2))
