# Platform Architecture

## Architectural goal

Build a reusable IT operations intelligence platform in which nine specialist agents share one execution contract, one governance layer, one comparison model and one operator workbench. Atlassian is the first integration surface, not a hard dependency of the agent domain model.

## Logical architecture

```text
Atlassian Forge UI / React Agent Workbench
                  |
           Forge bridge / API
                  |
             Backend API
                  |
       Authentication & tenant scope
                  |
            Agent Orchestrator
       /       |       |        \
   Registry  Context  Policy   Run State
       |       |       |        |
       +-------+-------+--------+
                  |
          Specialist Agents
       (01 through 09, same contract)
                  |
       Findings & Action Proposals
                  |
       Human Approval Service
                  |
       Policy Enforcement Gateway
                  |
       Provider-specific Action Adapters
                  |
      Actual source systems / isolated demo
                  |
       Snapshot + Diff + Verification
                  |
       Audit Store / Reporting / JSM
```

## Service boundaries

### Frontend / Forge app
- Navigation, agent selection and run history.
- Shared Agent Workbench.
- Dataset/source selection and run initiation.
- Findings, evidence, risk and proposed-action review.
- Human approval interaction.
- Before/after/difference and verification presentation.
- Audit timeline and export initiation.
- Atlassian-native issue/context surfaces.

The UI is not an authorization boundary. The backend must enforce tenant, role, policy and approval checks.

### Backend API
- Authenticates the caller and resolves tenant/workspace context.
- Validates requests and schema versions.
- Exposes run, finding, approval, execution and report resources.
- Enforces authorization and rate limits.
- Does not expose raw credentials to the browser.

### Orchestrator
- Selects registered agents and passes scoped context.
- Tracks run state and dependencies.
- Correlates findings by explicit evidence references.
- Requests cross-agent analysis without silently granting execution permission.
- Emits lifecycle events and handles timeout/retry policy.

### Specialist agents
Each agent owns domain-specific parsing, checks, evidence and proposal generation. Agents must not directly bypass governance to execute consequential actions.

### Governance and remediation
- Evaluates action policy, scope, risk and preconditions.
- Binds approval to a cryptographic hash of the exact action proposal and target version.
- Rejects stale, altered, expired or out-of-scope approvals.
- Executes only through allow-listed adapters with least privilege.
- Records action result, idempotency key and rollback/compensation information.

### Verification and comparison
- Captures source-specific baseline and post-action state.
- Produces normalized changes at record/field or metric/time-window level.
- Runs independent postconditions.
- Distinguishes passed, failed, partial and inconclusive outcomes.
- Does not treat an API success response as proof of remediation.

### Persistence
PostgreSQL is the intended system of record for tenants, runs, snapshots metadata, findings, proposals, approvals, executions, verification results and audit events. Large snapshots or exports may be stored in encrypted object storage in a later deployment.

## Shared agent lifecycle

```text
CREATED
  -> INGESTING
  -> BASELINE_CAPTURED
  -> INVESTIGATING
  -> FINDINGS_READY
  -> PLAN_READY
  -> AWAITING_APPROVAL
  -> APPROVED (or REJECTED / EXPIRED / STALE)
  -> EXECUTING
  -> EXECUTED (or FAILED / PARTIAL)
  -> VERIFYING
  -> VERIFIED (or VERIFICATION_FAILED / INCONCLUSIVE)
  -> CLOSED
```

A run may terminate early with FAILED, CANCELLED or NEEDS_ATTENTION. State transitions are validated server-side and recorded.

## Standardized comparison

- **Tabular sources:** stable primary key + field-level before/after values.
- **Time-series sources:** baseline and post-action windows, units, aggregation method and sample count.
- **Configuration sources:** normalized configuration path and old/new values, with secrets redacted.
- **Incident/workflow sources:** state transition, timestamps, linked issue IDs and evidence.
- **Provisioning sources:** requested versus actual resource state, approvals and fulfillment references.

Do not compare unrelated raw payloads. Each adapter supplies a domain-specific normalized comparison representation.

## Atlassian integration strategy

The initial product experience is a Forge app integrated with at least one supported Atlassian product. Jira Service Management is the primary ITSM workflow target. Forge modules, permissions, UI framework and Rovo capabilities must be validated against current Atlassian documentation and the actual developer site before implementation. Keep provider calls behind an integration adapter.

## Deployment model

Development supports a local backend and Forge development app. A later production deployment may run the Python services on a managed host or VPS, with TLS, PostgreSQL, secrets management, backups, monitoring and tenant isolation. Do not expose a development API publicly without authentication and network controls.
