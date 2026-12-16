# Shared Agent Workbench UI Specification

## Product experience

The operator should never have to learn nine different agent interfaces. Selecting any agent opens the same Agent Workbench with domain-specific data and labels populated from the shared contract.

## Global application shell

- Product identity and workspace/tenant selector.
- Main navigation: Overview, Agents, Runs, Approvals, Incidents, Audit & Reports, Settings.
- Agent status and connection indicators.
- Global search and current-user/role context.
- Clear sample/demo versus live environment indicator.

## Agent directory

Show all nine agents with:
- ID, name and purpose;
- implementation status (planned, prototype, tested, integrated, production-ready);
- supported sources and capabilities;
- last run, run status and open approvals;
- launch/view actions.

Never display a planned agent as operational.

## Workbench layout

### Header
Agent name/ID, implementation version, source, scope, run ID, sample/live badge, status, start/end timestamps.

### Summary strip
Records/assets inspected, findings by severity, proposed actions, approved actions, executed actions, verified outcomes and unresolved items. Values must be calculated from the run response, not hardcoded.

### Standard tabs
1. Overview
2. Original Data / Baseline
3. Findings & Evidence
4. Remediation Plan
5. Approval
6. Execution
7. Corrected Data / Post-state
8. Before & After
9. Verification
10. Audit History

Tabs may be grouped visually, but all information must remain discoverable.

## Data table requirements

- Search, sort, filters, pagination and column visibility.
- Stable row/entity identifier always visible.
- Show source timestamp and timezone where applicable.
- Clearly distinguish null, missing, empty and redacted values.
- Preserve data types and units.
- Do not silently truncate values; provide detail view.
- CSV export must respect authorization and redact sensitive columns by default.
- Synthetic demo records must be labelled as sample data.

## Findings panel

Each finding shows:
- severity and confidence;
- concise title and detailed explanation;
- affected entity/record IDs;
- evidence and source timestamps;
- detection rule/model/agent version;
- potential impact and uncertainty;
- related incidents or other agent findings, if grounded.

## Proposed action panel

Show exact target, operation, old value/state, proposed value/state, reason, evidence, risk, preconditions, expected outcome, reversibility and verification plan. Display a safe preview; never run SQL or infrastructure commands merely because they are displayed.

## Approval interaction

- Approve and reject controls are available only to authorized approvers.
- Require an explicit decision and optional rationale.
- Display the exact proposal version/hash being approved.
- Warn if the approval is expired or stale.
- No bulk approval for high-risk operations by default.
- Agents cannot approve their own actions.

## Before / After / Difference

Provide three synchronized views:
- **Before:** immutable baseline.
- **After:** actual post-execution state, not merely proposed values.
- **Difference:** only changed fields/metrics, with old value, new value, change type, action ID and verification result.

Support record-level and field-level navigation. Use clear labels for unchanged, changed, added, removed, failed and not verified. For telemetry, compare equivalent time windows and show units, aggregation and sample count.

## Verification

Show each postcondition, expected value/range, observed value, evidence reference, result (passed/failed/partial/inconclusive), timestamp and verifier. A run is not labelled successful if critical verification failed or is inconclusive.

## Audit history

Chronological, append-only timeline including run creation, baseline capture, findings, proposal creation, approval/rejection, execution attempt, adapter response, post-state capture, verification, export and closure. Include actor, role, timestamp, event ID and correlation ID.

## Accessibility and responsive behavior

- Keyboard-accessible navigation and actions.
- Semantic labels and sufficient contrast.
- Status must not rely on color alone.
- Responsive tables with a usable detail view on narrow screens.
- Clear confirmation for consequential actions.

## Visual direction

Use a restrained enterprise operations design: clear typography, dense but readable tables, neutral surfaces, consistent severity indicators, visible status chips, and focused charts. Avoid decorative gauges that do not aid a decision. The most important visual element is the trustworthy before/after difference.
