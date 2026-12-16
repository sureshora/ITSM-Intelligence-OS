# Backend

Python backend services live here.

Planned packages:
- `api/`: authenticated HTTP endpoints and request/response validation.
- `orchestrator/`: agent registry, dispatch and run state transitions.
- `agents/`: nine independent specialist agents.
- `governance/`: authorization, policy decisions and approval binding.
- `remediation/`: allow-listed action execution adapters.
- `verification/`: independent postcondition checks.

The backend framework and dependency set will be added in the runnable-skeleton milestone. Do not add live credentials or enable real write adapters as part of the initial scaffold.
