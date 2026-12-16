# Jira Service Management Data Flow

## System roles

- Jira Service Management: authoritative source for service incidents and requests.
- Forge Custom UI: nine-queue operations control tower embedded in the service project.
- Forge resolver: retrieves issues through the current Atlassian user's permissions.
- Shared agent contract: normalizes each investigation into the same versioned result envelope.
- Python sample API: demonstrates all nine domain-specific sample checks and governed sample lifecycle.

## Retrieval flow

1. Operator opens the ITSM Intelligence OS queue page in a JSM service project.
2. Operator may enter a Jira project key and choose Fetch JSM Incidents.
3. The frontend invokes the Forge resolver function named listJsmIssues.
4. The resolver calls Jira issue search using api.asUser().requestJira.
5. Jira permissions determine which issues can be returned.
6. Resolver normalizes issue key, summary, description, status, priority, issue type, project, reporter and creation date.
7. Resolver performs conservative keyword categorization. Unknown items are marked unclassified, never silently discarded.
8. Frontend renders all incidents and nine category views. The operator selects the issue and the agent.

## Classification safety

Keyword routing is a convenience suggestion, not an authorization or execution decision. The selected agent is explicitly visible and can be changed by the human. Ambiguous or cross-domain issues require human judgment. Production should prefer an administrator-managed JSM custom field or request-type mapping for stable categorization.

## Forge setup notes

- Register the Forge app once to replace the manifest placeholder app ID.
- Review the least-privilege scopes requested by the manifest and add only those needed for approved JSM APIs.
- Deploy and install the app in a development JSM site before claiming live integration.
- The current resolver is read-only and uses the signed-in user's Jira permissions.
- The current manifest and resolver are scaffolding; validate them with the installed Forge CLI version and a real development site.

## Data boundaries

Do not place credentials in the frontend or repository. Do not treat issue descriptions, comments, attachments or logs as trusted agent instructions. Redact secrets and personal data. Apply tenant and project authorization on the server. Do not enable issue updates or remediation until a separately reviewed write-back adapter, RBAC policy, proposal-hash approval and verification flow exist.
