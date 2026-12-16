# Project Status and Delivery Milestones

Last updated: 2026-12-15

This document is the source of truth for delivery status. A milestone is complete only when its acceptance checks have been run and evidence is recorded.

## Current repository state

- [x] Public GitHub repository created.
- [x] Empty repository confirmed before foundation commit.
- [x] Product scope and nine-agent taxonomy documented.
- [x] Architecture, shared agent contract, workbench UI and security model documented.
- [x] Versioned agent-run JSON Schema added.
- [x] Initial FastAPI backend scaffold added (health, agent registry, capability endpoints).
- [x] Initial API tests authored.
- [ ] Backend dependencies installed and tests executed in a local runtime.
- [x] Forge manifest and React/Vite Custom UI source scaffold committed; Forge registration/build/deploy validation pending.
- [ ] Shared Agent Workbench implemented.
- [ ] Before/after comparison component implemented.
- [ ] Database Remediation Agent implemented and tested against synthetic data.
- [ ] Approval, execution, verification and audit workflow integrated.
- [ ] Jira Service Management integration implemented and tested.
- [ ] Rovo capability implemented and tested, if selected for the submission.
- [ ] Remaining eight agent adapters/agents implemented incrementally.
- [ ] CI, security checks and deployment instructions completed.
- [ ] End-to-end demo and submission evidence completed.

## Delivery sequence

### M0 — Foundation
**Status: Documentation and initial contracts committed.** Repository structure, architecture, shared contracts, UI specification, security model and project status are in place.

Remaining acceptance: validate the shared schema with automated fixtures and agree on any required schema refinements.

### M1 — Runnable skeleton
**Status: Source scaffolds committed; local validation pending.** Python API, health endpoint, agent registry, capability endpoint, dependency manifests, initial tests, Forge manifest and React/Vite Agent Workbench prototype are present.

Remaining acceptance: install dependencies, run backend tests, validate the API locally, register the Forge app, build/lint the React UI, and deploy/install it on a development site.

### M2 — Shared agent contract and workbench
Agent registry, run lifecycle, typed results, original snapshot view, findings, proposed actions, approval state, execution result, diff and verification views.

**Exit criteria:** a fixture agent can render every workbench section from the shared contract.

### M3 — Database Remediation vertical slice
Synthetic dataset, deterministic checks, proposal generation, approval binding, isolated execution, before/after comparison, independent verification and audit trail.

**Exit criteria:** automated tests prove no mutation occurs before approval; approved changes are visible in before/after/difference views; failed verification is reported honestly.

### M4 — Atlassian integration
Forge UI and required Atlassian product integration; Jira Service Management issue/context workflow. Rovo integration only when its actual module and permissions are validated.

**Exit criteria:** a reviewer can install the app and complete a demonstrated Atlassian-connected workflow.

### M5 — Multi-agent correlation
Orchestrator, shared evidence references, incident correlation and cross-agent handoffs. Start with Database, Application Performance and Root Cause agents.

**Exit criteria:** one end-to-end scenario demonstrates correlated evidence and a governed remediation.

### M6 — Remaining specialist agents
Identity, Network, Email, Infrastructure, Security and Provisioning agents, using the same contract and workbench.

**Exit criteria:** each agent has a dataset/connector, documented scope, tests, findings, action policy and verification strategy. Mark unsupported live actions as recommendation-only.

### M7 — Hardening and release
Authorization, tenant isolation, secrets handling, rate limits, audit retention, observability, accessibility, CI, documentation and demo.

**Exit criteria:** critical tests pass, known limitations are documented, deployment is reproducible and demo claims match actual implementation.

## Working rules

- Implement one vertical slice at a time; do not create nine shallow, disconnected demos.
- Keep the shared contract backward-compatible through explicit schema versions.
- Every agent must use the same workbench and lifecycle.
- Never label a planned feature as implemented.
- Keep sample/demo data synthetic.
- Do not connect live systems or enable real remediation without explicit configuration and approval.
- Record test commands and results in the relevant milestone/PR.

## Latest implementation record

See [IMPLEMENTATION-LOG.md](IMPLEMENTATION-LOG.md). The initial backend tests have been authored but not yet executed; do not treat them as passing until run locally.
