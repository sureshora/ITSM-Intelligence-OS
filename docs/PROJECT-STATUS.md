# Project Status and Delivery Milestones

Last updated: 2026-12-15

This document is the delivery source of truth. Source committed is not the same as tested, deployed or production-ready.

## Current repository state

- [x] Public repository and product foundation.
- [x] Nine-agent taxonomy and shared versioned result schema 1.0.0.
- [x] Nine specialist sample-mode investigation rules implemented in the Python backend.
- [x] Nine synthetic incident fixtures, one for each specialist domain.
- [x] Common run lifecycle, evidence findings, proposed actions and proposal hashing.
- [x] Sample governance endpoints for approval/rejection and approval-gated simulation.
- [x] Simulation explicitly records that no source system was mutated.
- [x] React workbench updated with nine problem queues, incident register, human agent selection and shared investigation tabs.
- [x] Forge resolver source added to retrieve Jira issues through the signed-in user's permissions.
- [x] Forge resolver sample investigation path added for all nine agent IDs using the shared result envelope.
- [x] JSM issue keyword categorization added; unclassified incidents remain visible.
- [x] Nine-agent and governance API tests authored.
- [x] Backend CI tests passed in GitHub Actions: 7 passed.
- [x] Frontend production build and ESLint passed in GitHub Actions.
- [ ] Forge CLI lint and manifest validation executed.
- [ ] Forge app registered; placeholder app ID still needs replacement exactly once.
- [ ] App deployed and installed in a JSM development site; live retrieval not yet demonstrated.
- [ ] LLM provider and autonomous research/reasoning connected.
- [ ] Domain-specific live telemetry connectors implemented.
- [ ] Durable tenant-isolated run store and production RBAC/approval identity implemented.
- [ ] Real remediation adapters, independent post-action verification and durable audit storage implemented.
- [ ] JSM write-back and Rovo integration implemented and tested.

## Delivery milestones

### M0 — Foundation
**Source complete.** Product scope, architecture, shared contract, governance, documentation and repository layout are committed.

### M1 — Runnable skeleton
**Backend and frontend CI passed.** GitHub Actions run 22 completed successfully: 7 backend tests passed; Vite production build and ESLint passed. Forge CLI manifest validation and Atlassian deployment remain outstanding.

### M2 — Shared queues and workbench
**Source implemented; frontend CI passed.** Nine logical queues, incident register, explicit human agent selection and common workbench tabs are committed. The JSM resolver source still requires Forge CLI validation and a registered development-site test.

### M3 — Nine-agent sample investigation
**Source implemented; validation pending.** All nine agents have deterministic domain-specific sample checks, synthetic incidents, evidence-backed findings and proposed actions. This is not an LLM implementation or a live telemetry integration.

### M4 — Sample governance lifecycle
**Source implemented; validation pending.** In-memory run storage, proposal hashing, human decision endpoints and approval-gated sample simulation are committed. Simulation never changes a source system. Production RBAC, durable storage and live adapters remain outstanding.

### M5 — Atlassian integration
**Partial source scaffold.** Forge resolver retrieves Jira issues using the current user's permissions and performs keyword classification. App registration, manifest validation, deployment, installation and a live-site demonstration remain outstanding.

### M6 — Production agent intelligence and connectors
**Not complete.** LLM reasoning, agent tool research, domain telemetry and source-specific connectors remain to be implemented.

### M7 — Production governance and release
**Not complete.** Durable tenant isolation, identity/RBAC, real approval binding, execution adapters, independent verification, immutable audit retention, security review, CI results and deployment evidence are required.

## Safety rules

- Sample data is synthetic.
- No live source mutation is enabled.
- The sample approval API is not production authorization.
- Do not label source-only implementation as tested.
- Never permit an agent to approve its own proposal.
- A live action must be bound to a proposal hash, target, preconditions, expiry and authorized approver.
- A proposed value is never presented as corrected data before actual execution and post-state capture.

See IMPLEMENTATION-LOG.md, NINE-AGENT-IMPLEMENTATION.md and JSM-DATA-FLOW.md.
