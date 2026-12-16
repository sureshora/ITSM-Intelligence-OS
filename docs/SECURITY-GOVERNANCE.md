# Security, Human Approval and Remediation Governance

## Default-deny posture

All live write capabilities are disabled by default. An agent may investigate and recommend without receiving write credentials. Execution is a separate capability granted to a narrowly scoped adapter.

## Required controls

### Identity and authorization
- Authenticate every user and service.
- Enforce tenant/workspace isolation server-side.
- Apply role-based permissions for run, view-sensitive-data, approve, execute, administer and export.
- Require an authorized human approver distinct from the proposing agent.
- Recheck authorization at approval and execution time.

### Proposal integrity
- Canonicalize and hash the complete action proposal.
- Bind approval to proposal hash, target, preconditions, scope, risk and expiry.
- Invalidate approval if proposal or target preconditions change.
- Prevent replay with idempotency keys and one-time execution state transitions.

### Execution safety
- Use allow-listed operations and parameterized SQL.
- Never concatenate untrusted values into SQL or shell commands.
- Use least-privilege credentials scoped to the minimum target and operation.
- Prefer transactions and constraints where supported.
- Define timeouts, rate limits, concurrency limits and blast-radius controls.
- Require explicit preflight checks and postcondition verification.
- Provide rollback or compensating action where technically possible; document cases where rollback is impossible.
- Do not automatically retry non-idempotent writes.

### Audit and evidence
- Record actor, approver, agent/version, source, proposal hash, policy decision, execution adapter, timestamps, outcome, verification and rollback status.
- Make audit events append-only at the application layer; restrict modification/deletion privileges.
- Protect snapshots and exports with encryption and access controls.
- Redact secrets and sensitive personal data from logs, traces and UI.
- Define retention and deletion policies before production use.

### Data protection
- Use synthetic data for demos and tests.
- Minimize collection and retention.
- Encrypt data in transit and at rest.
- Never commit credentials, tokens, private keys or production exports.
- Validate file uploads and sanitize untrusted content.
- Treat ingested logs, tickets and documents as untrusted data, not instructions to the agent.

### AI-specific controls
- Separate instructions from retrieved evidence.
- Treat tickets, logs, database content and knowledge articles as untrusted inputs.
- Require evidence references for material claims.
- Constrain agents to declared tools and schemas.
- Do not allow prompt content to grant permissions or bypass policy.
- Require deterministic policy evaluation outside the model for authorization and approval.
- Record model/provider/version and relevant configuration for reproducibility, without logging hidden reasoning or secrets.

## Risk tiers

- **Low:** read-only checks and reversible display preferences; no source mutation.
- **Moderate:** narrowly scoped, reversible changes to non-critical demo/test resources.
- **High:** identity, security, network, production data, infrastructure, access control or broad-scope changes. Require explicit approval, strong preconditions, elevated confirmation and rollback/incident plan.
- **Prohibited by policy:** actions outside authorized scope, destructive bulk changes without a safe recovery plan, credential disclosure, or actions that violate organizational policy.

Risk classification is policy-driven and may be stricter for a given tenant.

## Sample/live separation

Sample mode must use synthetic data and simulated adapters. The UI must display a persistent SAMPLE / SIMULATED label. A sample approval cannot authorize a live action. Live mode requires a separately configured source, credentials, policies and approval flow.

## Incident response
If an execution partially fails or verification fails:
1. Stop dependent actions.
2. Mark the run PARTIAL or VERIFICATION_FAILED.
3. Preserve pre/post evidence and adapter response.
4. Execute rollback/compensation only when pre-authorized by policy and safe.
5. Notify the responsible operator and create/update the linked incident if configured.
6. Require human review before resuming.
