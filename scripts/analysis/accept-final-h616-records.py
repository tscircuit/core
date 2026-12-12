import json
import os
from pathlib import Path

expected = {"orangecrab": 50, "h3": 0, "a64": 0, "stmp157": 0,
            "a13": 96, "h616": 53, "butterstick": 55, "glider": 49,
            "imx6": 42, "icepi": 50}
summary = []
for name, connected in expected.items():
    root = Path("captured") / f"h616-final-{name}"
    base = json.loads((root / "base/public.json").read_text())
    head = json.loads((root / "head/public.json").read_text())
    for row in (base, head):
        assert row["circuit"] == name
        assert row["connected"] == connected
        assert row["physicalFindings"] == row["geometryErrors"] == 0
        assert row["timeoutSeconds"] == 120 and row["bunVersion"] == "1.4.3"
    assert base["fixtureHash"] == head["fixtureHash"]
    if name != "h616":
        assert base["userTsxHash"] == head["userTsxHash"]
    previous = {c["name"]: c for c in base["constraints"]}
    for constraint in head["constraints"]:
        if constraint.get("severity", "error") != "error":
            continue
        old = previous[constraint["name"]]
        if old["status"] == "met":
            assert constraint["status"] == "met"
    if name == "h616":
        hard = [c for c in head["constraints"] if c.get("severity", "error") == "error"]
        assert len(hard) == 9 and all(c["status"] == "met" for c in hard)
        control = json.loads((root / "control/public.json").read_text())
        assert control["connected"] == 0
        assert control["userTsxHash"] == head["userTsxHash"]
    else:
        assert base["packages"]["@tscircuit/capacity-autorouter"]["sha256"] == head["packages"]["@tscircuit/capacity-autorouter"]["sha256"]
    summary.append({"circuit": name, "before": base["connected"], "after": head["connected"],
                    "seconds": [base["seconds"], head["seconds"]],
                    "identicalCopper": base["copperHash"] == head["copperHash"]})
assert sum(row["identicalCopper"] for row in summary) == 8
print("ACCEPTED_ALL_TEN_NUMERICAL_RECORDS:" + json.dumps(summary))
with open(os.environ["GITHUB_STEP_SUMMARY"], "a") as report:
    report.write("All 20 immutable numerical records accepted: no connection, physical or hard timing losses. "
                 "H616 now meets 9/9 hard length constraints. OrangeCrab remains valid but is slower. "
                 "This validates the recorded solves; it does not rerun them. "
                 "The original H616 job failed only at SVG import after numerical acceptance; "
                 "the independent repeated full Core run 48905186244 fixes that export and passes.\n")
