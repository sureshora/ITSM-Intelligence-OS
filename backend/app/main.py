from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, Field
from app.registry import AGENTS
from app.sample_data import list_sample_incidents, get_sample_incident
from app.agents.engine import run_investigation
from app.governance import save_run, get_run, decide_approval, simulate_execution

app = FastAPI(title="ITSM Intelligence OS API",version="0.2.0",
    description="Nine-agent governed ITSM sample engine. Sample-only; no live remediation.")

class AgentRunRequest(BaseModel):
    issue_key: str
    agent_id: str
    operator_note: str | None = None

class ApprovalRequest(BaseModel):
    approved: bool
    approver_id: str = Field(min_length=1)
    rationale: str = Field(min_length=1)

@app.get("/health")
def health():
    return {"status":"ok","service":"itsm-intelligence-os-api","mode":"sample"}

@app.get("/api/v1/agents")
def list_agents():
    return {"agents":AGENTS,"count":len(AGENTS)}

@app.get("/api/v1/capabilities")
def capabilities():
    return {"run_modes":["sample","simulated"],"live_execution_enabled":False,
        "human_approval_required_for_consequential_actions":True,"shared_contract_version":"1.0.0",
        "agent_count":9,"jsm_live_integration":"Forge resolver scaffold; app registration and permissions required"}

@app.get("/api/v1/incidents")
def incidents():
    return {"incidents":list_sample_incidents(),"source":"synthetic_sample","count":9}

@app.get("/api/v1/incidents/{issue_key}")
def incident_detail(issue_key: str):
    item = get_sample_incident(issue_key)
    if not item:
        raise HTTPException(404,"Incident not found")
    return item

@app.post("/api/v1/runs")
def create_run(request: AgentRunRequest):
    issue = get_sample_incident(request.issue_key)
    if not issue:
        raise HTTPException(404,"Sample incident not found")
    try:
        result = run_investigation(issue,request.agent_id)
        result["run"]["operator_note"] = request.operator_note
        return save_run(result)
    except ValueError as exc:
        raise HTTPException(400,str(exc)) from exc

@app.get("/api/v1/runs/{run_id}")
def read_run(run_id: str):
    result = get_run(run_id)
    if not result:
        raise HTTPException(404,"Run not found")
    return result

@app.post("/api/v1/runs/{run_id}/approval")
def approval(run_id: str, request: ApprovalRequest):
    try:
        return decide_approval(run_id,request.approved,request.approver_id,request.rationale)
    except KeyError as exc:
        raise HTTPException(404,str(exc)) from exc
    except ValueError as exc:
        raise HTTPException(409,str(exc)) from exc

@app.post("/api/v1/runs/{run_id}/simulate")
def simulate(run_id: str):
    try:
        return simulate_execution(run_id)
    except KeyError as exc:
        raise HTTPException(404,str(exc)) from exc
    except ValueError as exc:
        raise HTTPException(409,str(exc)) from exc
