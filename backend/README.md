# Backend API

FastAPI sample-mode service for the nine-agent ITSM Intelligence OS.

## Run locally

\`\`\`powershell
cd backend
python -m venv .venv
.venv\\Scripts\\Activate.ps1
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
\`\`\`

## Test

\`\`\`powershell
pytest -q
\`\`\`

## Endpoints

- \`GET /health\`
- \`GET /api/v1/agents\` — nine specialist agents
- \`GET /api/v1/incidents\` — nine synthetic queue examples
- \`GET /api/v1/incidents/{issue_key}\`
- \`POST /api/v1/runs\` — human-selected agent investigation
- \`GET /api/v1/runs/{run_id}\`
- \`POST /api/v1/runs/{run_id}/approval\` — sample approval/rejection
- \`POST /api/v1/runs/{run_id}/simulate\` — simulation only after approval

## Safety and limitations

- All fixture incidents and telemetry are synthetic.
- The deterministic rule engine is an explainable sample implementation, not an LLM.
- Approval identity is a test fixture input; production must derive identity and permissions from authenticated Atlassian context and enforce RBAC server-side.
- In-memory run state is lost on restart; production needs durable tenant-isolated storage and append-only audit controls.
- The simulate endpoint never writes to JSM or external systems.
- Live remediation is disabled. Domain-specific production connectors, secret management, LLM provider, policy engine and independent telemetry verification are not configured.
