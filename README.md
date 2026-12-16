# ITSM Intelligence OS

**Nine AI Auditors. One Governed ITSM Intelligence Platform.**

ITSM Intelligence OS is a reusable, multi-agent platform for investigating IT operations, identifying evidence-backed problems, proposing corrective actions, obtaining human approval, executing approved changes through controlled adapters, and independently verifying outcomes.

The platform is designed around one consistent operator experience: every agent uses the same workbench and presents **Original Data → Findings → Proposed Remediation → Human Approval → Execution → Corrected Data → Difference → Verification → Audit History**.

> **Project status:** Early implementation. A documentation foundation, shared result schema and read-only FastAPI scaffold are committed. The Forge UI, specialist remediation logic, live integrations and end-to-end workflow remain under development.

## Product principles

1. **Reusable agents:** specialized agents implement a shared contract and can run independently or under the orchestrator.
2. **One workbench:** all nine agents use the same UI components and comparison experience.
3. **Evidence before action:** findings include affected assets/records, evidence, confidence, severity, and rationale.
4. **Human governance:** consequential changes require an authorized human approval before execution.
5. **Safe execution:** use scoped credentials, allow-listed operations, preconditions, transactions where supported, and rollback/compensation plans.
6. **Independent verification:** verify the actual post-change state; never infer success merely because an API or SQL statement returned without error.
7. **Auditable history:** preserve original snapshots, proposed actions, approvals, execution evidence, differences, verification, and actor/time metadata.
8. **Pluggable integrations:** Atlassian Forge/Jira Service Management is the initial hackathon integration; provider adapters keep the core portable.

## Nine specialist agents

| ID | Agent | Primary domain |
|---|---|---|
| AGENT-01 | Database Remediation | Data quality and approved database corrections |
| AGENT-02 | Password & Identity Access Auditor | Authentication, accounts, roles, access and lockouts |
| AGENT-03 | Application Performance Auditor | API latency, errors, transactions and service health |
| AGENT-04 | Network Connectivity Auditor | DNS, reachability, packet loss and network alerts |
| AGENT-05 | Email & Messaging Auditor | Delivery, SMTP, queues and domain configuration |
| AGENT-06 | Infrastructure Capacity Auditor | CPU, memory, disk and capacity trends |
| AGENT-07 | Security & Suspicious Login Auditor | Suspicious events, access anomalies and containment proposals |
| AGENT-08 | Recurring Incident & Root Cause Auditor | Incident correlation, root cause and permanent corrective actions |
| AGENT-09 | Employee Onboarding & IT Provisioning Auditor | Approved account, software, license and equipment provisioning |

## Standard operator workflow

1. Select an agent and a connected or sample data source.
2. Capture an immutable baseline snapshot (or a source-specific baseline for telemetry).
3. Run investigation and review evidence-backed findings.
4. Generate a remediation plan with exact proposed changes, risk, preconditions and rollback strategy.
5. Submit each consequential action for human approval.
6. Execute only approved, still-valid actions through a scoped adapter.
7. Capture the actual post-execution state and calculate a field/metric-level difference.
8. Run independent verification and record pass, fail or inconclusive status.
9. Export and inspect the audit report.

## Repository layout

```text
frontend/
  forge-app/              Atlassian Forge app and shared agent workbench
backend/
  app/                    Initial FastAPI service and agent registry
  orchestrator/           Agent dispatch and workflow coordination
  agents/                 Nine specialist agent packages
  remediation/             Approval-gated action execution
  verification/            Independent post-change checks
  governance/              Policy, approvals and audit services
shared/
  schemas/                 Versioned contracts and JSON Schemas
  comparison/              Shared before/after diff model
  audit/                   Audit event conventions
datasets/                  Synthetic, non-production demonstration data
docs/                      Architecture, UI, security and delivery docs
tests/                     Contract, unit and integration tests
```

## Technology direction

- **Atlassian experience:** Forge app, with Jira Service Management and Rovo integration as the initial target.
- **Frontend:** React-based shared Agent Workbench.
- **Backend:** Python API and specialist agent services.
- **Persistence:** PostgreSQL for application state, approvals, execution records and audit metadata.
- **Contracts:** versioned JSON Schemas shared by every agent.
- **Testing:** contract tests, deterministic synthetic fixtures, adapter tests and end-to-end workflow tests.

Specific framework and Forge module choices will be locked in the implementation phase after validating the current Atlassian platform requirements.

## Safety boundaries

- No production database, identity directory, network device, mail system or infrastructure is modified by a demo run.
- Sample mode uses synthetic datasets and simulated adapters.
- Live adapters are disabled by default and require explicit configuration, least-privilege credentials and policy checks.
- Human approval is mandatory for consequential actions. An agent cannot approve its own proposal.
- Approval is bound to the exact action payload/version. If the target state changes or the proposal is modified, approval becomes stale and must be requested again.
- Secrets must never be committed. Use environment variables or a managed secret store.
- Logs and exports must redact credentials, tokens, personal data and other sensitive values.

## Local development

The initial backend scaffold is in [backend/README.md](backend/README.md). It provides a read-only health endpoint, agent registry and capability endpoint. Its automated tests are authored but have not yet been run in a local environment. The Forge application scaffold and full workbench are the next implementation milestone.

## Project tracking

See [docs/PROJECT-STATUS.md](docs/PROJECT-STATUS.md) for milestone acceptance criteria and verified status. See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md), [docs/AGENT-CONTRACT.md](docs/AGENT-CONTRACT.md), [docs/WORKBENCH-UI-SPEC.md](docs/WORKBENCH-UI-SPEC.md) and [docs/SECURITY-GOVERNANCE.md](docs/SECURITY-GOVERNANCE.md).

## License

A license has not yet been selected. Do not assume this repository grants rights to reuse, distribute or commercialize the code until a license is added.
