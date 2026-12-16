# ITSM Intelligence OS

**Nine AI Auditors. One Governed ITSM Intelligence Platform.**

A reusable IT operations intelligence platform with nine specialist problem queues, one shared Agent Workbench, Jira Service Management intake, human-directed agent selection and a governed investigation lifecycle.

## Current implementation status

The repository now contains source implementations for all nine deterministic sample-mode auditors, nine synthetic incidents, a common result contract, sample approval-gated simulation, a React control-tower UI and a Forge resolver for read-only Jira issue retrieval.

**Important:** this is an implementation milestone, not a production release. LLM-based autonomous research/reasoning, live telemetry connectors, production authorization, durable run storage, real remediation adapters, independent post-action verification, JSM write-back, Forge registration/deployment and end-to-end validation remain outstanding. The Forge resolver runs deterministic sample investigations under the shared result contract; the frontend does not call the separate Python API. Neither implementation uses an LLM provider yet, and frontend approval controls remain demonstration-only.

## Product interaction model

- Jira Service Management remains the system of record for incidents.
- The Forge app presents nine logical queues over the same JSM issue collection.
- A human selects an incident and explicitly selects one of the nine agents.
- The selected agent uses the common run contract and workbench lifecycle.
- AI may investigate and recommend; consequential execution always requires an authorized human.
- Sample execution is simulation only and never mutates an external source.

## Nine specialist agents

| ID | Queue / agent | Domain evidence |
|---|---|---|
| AGENT-01 | Database Remediation Auditor | Query latency, connection utilization, deadlocks, data quality |
| AGENT-02 | Password & Identity Access Auditor | Authentication failures, lockouts, MFA, account and role state |
| AGENT-03 | Application Performance Auditor | p95 latency, error rates, traces, deployment correlation |
| AGENT-04 | Network Connectivity Auditor | DNS, reachability, packet loss, routing and latency |
| AGENT-05 | Email & Messaging Auditor | Mail queue depth, SMTP response, delivery failures, mailbox capacity |
| AGENT-06 | Infrastructure Capacity Auditor | CPU, memory, disk and capacity headroom |
| AGENT-07 | Security & Suspicious Login Auditor | Authentication anomalies, unfamiliar location, MFA and reputation signals |
| AGENT-08 | Recurring Incident & Root Cause Auditor | Incident recurrence, related issues and change correlation |
| AGENT-09 | Employee Onboarding & IT Provisioning Auditor | Identity, MFA, license, device, group and approval checklist |

All nine sample agents emit the same versioned Agent Run contract (schema 1.0.0). Results can carry baseline data, findings, evidence references, proposed actions, risk, preconditions, rollback and verification plans, approval state, execution state, post-state, differences and audit events.

## Shared governed workflow

1. Retrieve a JSM incident and preserve its issue key.
2. Capture original data and relevant evidence.
3. Investigate using the human-selected specialist agent.
4. Produce evidence-backed findings and root-cause hypotheses.
5. Discover and compare solution options.
6. Create a proposed action with exact target, before/after, risk, preconditions, rollback and verification plan.
7. Obtain authorized human approval bound to the exact proposal hash and target state.
8. Revalidate approval and preconditions before execution.
9. Execute only through an allow-listed, least-privilege adapter.
10. Capture actual post-state and calculate differences.
11. Independently verify and append the audit history.

## Repository layout

- frontend/forge-app/ — Forge JSM queue page, Custom UI and Jira issue resolver.
- backend/app/agents/ — deterministic sample investigation engine for nine domains.
- backend/app/sample_data.py — nine synthetic incident fixtures and agent definitions.
- backend/app/governance.py — in-memory sample approval and simulation lifecycle.
- backend/app/main.py — FastAPI sample API.
- shared/schemas/ — versioned shared agent result schema.
- docs/ — architecture, governance, JSM flow, agent implementation and project status.

## Local backend development

From the backend directory, create a Python virtual environment, install requirements.txt, then run:
- uvicorn app.main:app --reload --port 8000
- pytest -q

The API exposes health, agent registry, nine sample incidents, sample investigation runs, sample approval/rejection and approval-gated simulated execution. In-memory state resets when the process restarts.

## Forge development

From frontend/forge-app, run npm install, npm run build, npm run lint and forge lint.

The manifest still contains a placeholder app ID. Register the Forge app once, then deploy and install it on a JSM development site. See frontend/forge-app/README.md. Do not claim the live JSM connection is operational until deployment, installation, permissions and issue retrieval are validated in that site.

## Build and test status

GitHub Actions CI run 22 passed: 7 backend tests passed, the Vite production build succeeded, and ESLint passed. The CI run also reported 12 npm dependency vulnerabilities (7 moderate and 5 high), which require review before production. See the [CI run](https://github.com/sureshora/ITSM-Intelligence-OS/actions/runs/49694607803).

## Safety boundaries and known gaps

- All included incident fixtures are synthetic.
- The Python sample engine is deterministic rule-based logic, not an LLM.
- The frontend currently provides a UI investigation preview and does not invoke the Python API.
- The JSM resolver is read-only and runs as the signed-in Atlassian user.
- Keyword categorization is a suggestion; unclassified issues remain visible and humans choose the agent.
- Sample approval is not production RBAC. The frontend approval control is demonstration-only.
- Sample simulation does not write to JSM or any external system.
- Production requires authenticated approver identity, tenant isolation, durable storage, secret management, evidence connectors, LLM/tool policy, controlled adapters, independent verification and append-only audit retention.

See docs/PROJECT-STATUS.md, docs/NINE-AGENT-IMPLEMENTATION.md, docs/JSM-DATA-FLOW.md and docs/SECURITY-GOVERNANCE.md.

## License

A license has not yet been selected. Do not assume this repository grants rights to reuse, distribute or commercialize the code until a license is added.
