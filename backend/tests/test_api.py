from fastapi.testclient import TestClient

from app.main import app

client = TestClient(app)


def test_health_endpoint() -> None:
    response = client.get("/health")
    assert response.status_code == 200
    assert response.json()["status"] == "ok"


def test_nine_agents_are_registered() -> None:
    response = client.get("/api/v1/agents")
    assert response.status_code == 200
    agents = response.json()["agents"]
    assert len(agents) == 9
    assert [agent["agent_id"] for agent in agents] == [
        f"AGENT-{number:02d}" for number in range(1, 10)
    ]


def test_live_execution_is_disabled_in_scaffold() -> None:
    response = client.get("/api/v1/capabilities")
    assert response.status_code == 200
    assert response.json()["live_execution_enabled"] is False
