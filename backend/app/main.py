from fastapi import FastAPI

from app.registry import AGENTS

app = FastAPI(
    title="ITSM Intelligence OS API",
    version="0.1.0",
    description="Governed multi-agent IT operations intelligence API. Initial scaffold is sample/read-only.",
)


@app.get("/health", tags=["system"])
def health() -> dict[str, str]:
    return {"status": "ok", "service": "itsm-intelligence-os-api"}


@app.get("/api/v1/agents", tags=["agents"])
def list_agents() -> dict[str, list[dict[str, str]]]:
    return {"agents": AGENTS}


@app.get("/api/v1/capabilities", tags=["system"])
def capabilities() -> dict[str, object]:
    return {
        "run_modes": ["sample", "simulated"],
        "live_execution_enabled": False,
        "human_approval_required_for_consequential_actions": True,
        "shared_contract_version": "1.0.0",
    }
