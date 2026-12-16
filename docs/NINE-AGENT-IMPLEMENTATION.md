# Nine-Agent Implementation

## Product interaction model

Jira Service Management (JSM) is the incident system of record. The ITSM Intelligence OS Forge queue page is the operations control tower. It presents nine logical problem queues over the same JSM issue collection; the queues are not nine separate databases.

A human selects an incident, reviews its original ticket data, chooses one of the nine specialist agents, and starts an investigation. The system preserves the source issue key as the correlation identifier.

## Nine specialist domains

| ID | Queue | Agent | Primary evidence |
|---|---|---|---|
| AGENT-01 | Database | Database Remediation Auditor | Query latency, connection usage, deadlocks, data-quality checks |
| AGENT-02 | Identity & Access | Password & Identity Access Auditor | Authentication failures, lockouts, MFA and role state |
| AGENT-03 | Application Performance | Application Performance Auditor | p95 latency, error rates, traces, deployment correlation |
| AGENT-04 | Network Connectivity | Network Connectivity Auditor | DNS checks, reachability, packet loss, routing and latency |
| AGENT-05 | Email & Messaging | Email & Messaging Auditor | Queue depth, SMTP responses, delivery failures, mailbox capacity |
| AGENT-06 | Infrastructure Capacity | Infrastructure Capacity Auditor | CPU, memory, disk, node health and capacity headroom |
| AGENT-07 | Security | Security & Suspicious Login Auditor | Authentication anomalies, unfamiliar location, MFA and reputation signals |
| AGENT-08 | Recurring Incidents & Root Cause | Recurring Incident & Root Cause Auditor | Incident recurrence, related issue keys, service/change correlation |
| AGENT-09 | Employee Onboarding & IT Provisioning | Employee Onboarding & IT Provisioning Auditor | Identity, MFA, license, device, groups and approval checklist |

## Shared workflow

1. Retrieve JSM issue and preserve source identity.
2. Capture an immutable original-data baseline.
3. Gather domain evidence through approved read-only connectors.
4. Produce findings with evidence references, severity, confidence and impact.
5. Develop and compare solution options; state assumptions and unknowns.
6. Create a proposed action with target, before/after, risk, preconditions, rollback and verification plan.
7. Obtain human approval bound to the canonical proposal hash, target and preconditions.
8. Revalidate approval and preconditions immediately before execution.
9. Execute only through an allow-listed, least-privilege adapter.
10. Capture actual post-state, calculate differences and independently verify.
11. Append audit events and link the outcome to the original JSM issue.

## Current implementation boundary

- The Python API contains deterministic, explainable sample-mode checks for all nine domains.
- Nine synthetic incident fixtures exercise each specialist path.
- The common result envelope is versioned as schema 1.0.0.
- Sample approval and simulated execution are implemented in an in-memory demonstration store. Simulation does not mutate a source system.
- The Forge Custom UI includes nine queues, an incident register, explicit human agent selection, and common investigation tabs.
- A Forge resolver fetches Jira issues through the authenticated user context, applies initial keyword categorization and runs deterministic sample investigations for all nine agents under the shared result envelope.
- Live JSM issue intake is read-only; without domain telemetry connectors, the resolver records ticket evidence and explicitly reports that specialist analysis is incomplete.

## Not yet production-complete

The following must not be represented as complete: LLM-based autonomous research/reasoning, live domain telemetry connectors, durable tenant-isolated run storage, production RBAC/approval identity, real execution adapters, independent post-action verification, immutable external audit storage, JSM write-back, Rovo integration, app registration, deployment and installation.

Ticket keyword categorization is a suggestion only. Human agent selection remains available, and unclassified issues stay visible in the incident register.
