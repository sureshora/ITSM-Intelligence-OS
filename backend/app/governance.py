"""In-memory sample governance. Production requires durable storage and authenticated RBAC."""
from copy import deepcopy
from datetime import datetime, timezone
from hashlib import sha256
import json

RUNS = {}

def save_run(result):
    RUNS[result["run"]["run_id"]] = deepcopy(result)
    return deepcopy(result)

def get_run(run_id):
    item = RUNS.get(run_id)
    return deepcopy(item) if item else None

def decide_approval(run_id, approved: bool, approver_id: str, rationale: str):
    run = RUNS.get(run_id)
    if not run:
        raise KeyError("Run not found")
    if not run["approval"]["required"]:
        raise ValueError("This run has no proposed action requiring approval")
    if not approver_id.strip():
        raise ValueError("approver_id is required")
    if not rationale.strip():
        raise ValueError("Approval or rejection rationale is required")
    current_hash = sha256(json.dumps(run["proposed_actions"],sort_keys=True).encode()).hexdigest()
    if current_hash != run["approval"]["proposal_hash"]:
        run["approval"]["status"] = "stale"
        run["run"]["status"] = "stale"
        raise ValueError("Proposal changed after creation; approval invalidated")
    now = datetime.now(timezone.utc).isoformat()
    run["approval"].update({"status":"approved" if approved else "rejected","approver_id":approver_id,"decided_at":now,"rationale":rationale})
    run["run"]["status"] = "approved" if approved else "rejected"
    run["audit_events"].append({"event_id":"EVT-"+str(len(run["audit_events"])+1).zfill(3),"event_type":"human_approval" if approved else "human_rejection","occurred_at":now,"actor_id":approver_id,"details":{"proposal_hash":current_hash,"rationale":rationale}})
    return deepcopy(run)

def simulate_execution(run_id):
    run = RUNS.get(run_id)
    if not run:
        raise KeyError("Run not found")
    if run["approval"]["status"] != "approved":
        raise ValueError("Execution blocked: a valid human approval is required")
    if run["run"]["mode"] != "sample":
        raise ValueError("This endpoint only supports sample-mode simulation")
    now = datetime.now(timezone.utc).isoformat()
    run["execution"].update({"status":"simulated","actions":[{"action_id":a["action_id"],"status":"simulated","note":"No source system was changed."} for a in run["proposed_actions"]],"started_at":now,"completed_at":now})
    run["post_state"] = {"captured_at":now,"snapshot_ref":run["baseline"]["snapshot_ref"]+"?simulated=true","integrity_hash":run["baseline"]["integrity_hash"],"summary":{"simulation_only":True,"source_mutated":False}}
    run["differences"] = [{"entity_id":a["target"].get("service","target"),"path":a["operation"],"before":a.get("before"),"after":a.get("after"),"change_type":"unchanged","action_id":a["action_id"],"verification_status":"not_applicable"} for a in run["proposed_actions"]]
    run["verification"].update({"status":"inconclusive","checks":[{"check":"simulation_safety","status":"passed","detail":"Confirmed no source mutation."},{"check":"real_remediation","status":"not_run","detail":"Simulation cannot prove a production fix."}],"verified_at":now,"verifier":"sample-verification-engine"})
    run["run"].update({"status":"inconclusive","completed_at":now})
    run["audit_events"].append({"event_id":"EVT-"+str(len(run["audit_events"])+1).zfill(3),"event_type":"sample_execution_simulated","occurred_at":now,"actor_id":"sample-execution-engine","details":{"source_mutated":False}})
    return deepcopy(run)
