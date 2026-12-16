# Reusable Agent Contract

## Purpose

All nine agents implement the same versioned contract. Domain-specific logic may differ, but lifecycle, governance, result rendering, comparison and audit semantics must remain consistent.

## Required agent metadata

- `agent_id`: stable identifier, e.g. `AGENT-01`.
- `name`: human-readable name.
- `version`: semantic version of agent implementation.
- `contract_version`: schema version, initially `1.0.0`.
- `domain`: supported operational domain.
- `capabilities`: investigation, recommendation, execution (only if an approved adapter exists), verification.
- `supported_sources`: explicit source types and versions.
- `action_modes`: recommendation-only, simulated, or live-approved.

## Run input

A run request must include:
- tenant/workspace identifier derived from authenticated server context, not trusted from an arbitrary browser field;
- agent identifier and requested agent version/range;
- source connector identifier and source scope;
- sample/live mode;
- requested investigation scope and time window;
- correlation/context references, if any;
- idempotency key;
- actor identity and authorization context supplied by the backend.

Secrets are resolved server-side from a secret manager or protected environment. They are never included in run JSON or browser responses.

## Required result envelope

Every agent returns these sections, even when a section is empty or not applicable:

1. `run`: run ID, status, timestamps, contract and agent versions.
2. `source`: source type, display name, scope and sample/live mode; sensitive connection details excluded.
3. `baseline`: baseline snapshot reference, capture time, schema/metric description and integrity hash.
4. `findings`: finding ID, title, description, severity, confidence, affected entity references, evidence references and explanation.
5. `proposed_actions`: exact operation, target, before-state/version, intended after-state, risk, preconditions, reversibility and verification plan.
6. `approval`: required flag, status, approver, decision time, expiry and approved proposal hash.
7. `execution`: status, action IDs, adapter, start/end time, result references and rollback/compensation status.
8. `post_state`: post-execution snapshot or observation reference.
9. `differences`: normalized changes with old/new values, units where relevant and per-change status.
10. `verification`: checks, observed values, expected values, result and verifier identity/version.
11. `audit_events`: append-only event references and timestamps.
12. `limitations`: unavailable evidence, skipped actions, assumptions and unresolved issues.

## Important semantics

- A finding is not an action.
- A recommendation is not an approval.
- An approval is not proof of execution.
- An execution response is not proof of successful remediation.
- A verification result must reference the exact action and post-state it evaluated.
- Missing data is represented as unknown/null with an explanation, not silently converted into a healthy value.
- Agents must not invent source facts or fabricate metrics.
- Confidence must have a documented meaning; it is not a substitute for evidence.
- Findings and actions must have stable IDs within a run.
- Every proposed action must state whether it is safe to retry and how idempotency is enforced.

## Human approval binding

Approval must bind to:
- proposal ID and immutable proposal hash;
- target/source identity and version or precondition;
- exact operation and parameters;
- requested scope;
- risk classification;
- expiry;
- authorized approver and role.

Any modification to the proposal or relevant target precondition invalidates approval. The executor rechecks approval and preconditions immediately before action.

## Execution modes

- `recommendation_only`: no writes; show proposed change only.
- `simulated`: use isolated synthetic data or a fake adapter; clearly label the result as simulated.
- `live_approved`: only available when a configured adapter, policy, permission and valid human approval all pass.

## UI guarantee

The workbench renders all agents from this common envelope. Domain-specific panels may be added, but they must not remove the standard baseline, findings, approval, action, difference, verification and audit sections.
