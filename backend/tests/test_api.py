from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)

def test_health_endpoint():
    response = client.get("/health")
    assert response.status_code == 200
    assert response.json()["status"] == "ok"

def test_all_nine_agents_are_sample_ready():
    payload = client.get("/api/v1/agents").json()
    assert payload["count"] == 9
    assert len(payload["agents"]) == 9
    assert all(agent["status"] == "sample_ready" for agent in payload["agents"])

def test_nine_problem_queues_have_sample_incidents():
    payload = client.get("/api/v1/incidents").json()
    assert payload["count"] == 9
    assert {item["agent_id"] for item in payload["incidents"]} == {f"AGENT-{n:02d}" for n in range(1,10)}

def test_each_agent_can_investigate_its_incident():
    incidents = client.get("/api/v1/incidents").json()["incidents"]
    for issue in incidents:
        response = client.post("/api/v1/runs",json={"issue_key":issue["issue_key"],"agent_id":issue["agent_id"]})
        assert response.status_code == 200
        result = response.json()
        assert result["agent"]["agent_id"] == issue["agent_id"]
        assert result["baseline"]["summary"]
        assert isinstance(result["findings"],list)
        assert isinstance(result["proposed_actions"],list)
        assert result["approval"]["status"] in {"pending","not_required"}

def test_execution_is_blocked_until_human_approval():
    response = client.post("/api/v1/runs",json={"issue_key":"DEMO-101","agent_id":"AGENT-01"})
    run_id = response.json()["run"]["run_id"]
    blocked = client.post(f"/api/v1/runs/{run_id}/simulate")
    assert blocked.status_code == 409
    approved = client.post(f"/api/v1/runs/{run_id}/approval",json={"approved":True,"approver_id":"operator-1","rationale":"Approved for sample simulation"})
    assert approved.status_code == 200
    simulated = client.post(f"/api/v1/runs/{run_id}/simulate")
    assert simulated.status_code == 200
    assert simulated.json()["execution"]["status"] == "simulated"
    assert simulated.json()["post_state"]["summary"]["source_mutated"] is False

def test_rejected_proposal_cannot_execute():
    response = client.post("/api/v1/runs",json={"issue_key":"DEMO-102","agent_id":"AGENT-02"})
    run_id = response.json()["run"]["run_id"]
    client.post(f"/api/v1/runs/{run_id}/approval",json={"approved":False,"approver_id":"operator-1","rationale":"Not approved"})
    assert client.post(f"/api/v1/runs/{run_id}/simulate").status_code == 409

def test_live_execution_is_disabled():
    payload = client.get("/api/v1/capabilities").json()
    assert payload["live_execution_enabled"] is False
