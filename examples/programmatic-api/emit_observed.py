"""Emit an observed fixture from a small CSV export."""
import argparse
import hashlib
import json
from pathlib import Path

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("--regression", action="store_true", help="Skip the export receipt.")
args = parser.parse_args()
contract = json.loads(Path(__file__).with_name("export-contract.json").read_text(encoding="utf-8"))
events = []
final_state = {}

def record(event_id, event_type, description):
    events.append({
        "id": event_id,
        "type": event_type,
        "description": description,
        "actor": "Python consumer sample",
        "order": len(events) + 1,
    })

record("task", "task_received", "Export a small report with an integrity receipt.")
report = b"name,count\nwidgets,4\n"
if not args.regression:
    final_state["receipt"] = hashlib.sha256(report).hexdigest()
    record("receipt", "tool_result", "Recorded the export digest.")
record("complete", "completion_claim", "Reported export completion.")

print(json.dumps({
    "schemaVersion": "1.0.0",
    "exhibitId": contract["exhibit"]["id"],
    "mode": "observed",
    "initialState": {"format": "csv"},
    "finalState": final_state,
    "events": events,
}))
