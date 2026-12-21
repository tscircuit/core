import json,hashlib,sys
from pathlib import Path
for location in sys.argv[1:]:
    directory = Path(location)
    results = json.loads((directory / "results.json").read_text())["cases"][0]
    report = results["assessment"]
    print(location,results["status"],report["connectedNets"],report["requestedNets"],results["wallMs"],results["peakRssMb"])
    print({k:v for k,v in report["findings"].items() if v})
    print("Length checks",sum(t["status"]=="met" for t in report["ddrConstraints"]),len(report["ddrConstraints"]))
    data = json.loads((directory / "icepi/circuit.json").read_text())
    traces = [t for t in data if t["type"]=="pcb_trace"]
    def signature(t):
        return [(p["route_type"],p.get("layer"),p.get("from_layer"),p.get("to_layer"),round(p["x"],6),round(p["y"],6),p.get("width")) for p in t["route"]]
    copper = sorted(json.dumps(signature(t)) for t in traces)
    print("Copper",len(copper),hashlib.sha256(json.dumps(copper).encode()).hexdigest())
    assert report["connectedNets"]==report["requestedNets"]==50
    assert not any(v for k,v in report["findings"].items() if not k.startswith("ddr_"))
