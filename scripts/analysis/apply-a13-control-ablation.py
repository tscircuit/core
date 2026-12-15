from pathlib import Path
import hashlib, os
variant = os.environ["VARIANT"]
allowed = ["progress_only", "normal_bridges", "frozen_bridges", "shortcut_off", "native_target", "order_flag_off", "main_control_policy", "order_progress", "order_bridge"]
assert variant in allowed
path = Path("head/lib/route-fresh-surface-buses.ts")
source = path.read_text()
if variant in ["progress_only", "normal_bridges", "frozen_bridges", "main_control_policy", "order_progress"]:
    target = "      if (!allowPocketRepair) break\n"
    assert source.count(target) == 1
    source = source.replace(target, "")
if variant in ["normal_bridges", "main_control_policy", "order_bridge"]:
    target = "  if (!allowPocketRepair) return null\n"
    assert source.count(target) == 1
    source = source.replace(target, "")
if variant == "frozen_bridges":
    target = "  if (!allowPocketRepair) return null\n  const bridge = yield* insertSurfaceSignal(state, name)"
    assert source.count(target) == 1
    source = source.replace(target, "  const bridge = yield* insertSurfaceSignal(state, name, {\n    maxReleasedCandidates: allowPocketRepair ? undefined : 0,\n  })")
path.write_text(source)
if variant == "shortcut_off":
    path = Path("head/lib/negotiate-signal-sites.ts")
    source = path.read_text()
    start = source.index("  const directNative = getDirectNativeSignal({")
    end = source.index("  const hard = fixedCopper(base)", start)
    source = source[:start] + source[end:]
    path.write_text(source)
if variant == "native_target":
    path = Path("head/lib/negotiate-signal-sites.ts")
    source = path.read_text()
    target = "  const directNative = getDirectNativeSignal({"
    assert source.count(target) == 1
    source = source.replace(target, "  const directNative = base.connections.length === 1 && targets.get(base.connections[0].name) === base.connections[0].pointsToConnect[0].layer && getDirectNativeSignal({")
    path.write_text(source)
if variant in ["order_flag_off", "main_control_policy", "order_progress", "order_bridge"]:
    path = Path("head/lib/route-fresh-surface-buses.ts")
    source = path.read_text()
    target = "                  controlOrdersComplete: control.value.completedOrder,\n"
    assert source.count(target) == 1
    source = source.replace(target, "")
    path.write_text(source)
print("CONTROL_ABLATION_SOURCE:" + variant + ":" + hashlib.sha256(source.encode()).hexdigest())
