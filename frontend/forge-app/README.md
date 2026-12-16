# Atlassian Forge App

This directory contains the Jira Service Management Custom UI queue page and Forge resolver for ITSM Intelligence OS.

## Current source capabilities

- Nine problem queue views over one incident collection.
- Sample incident register for all nine domains.
- Human selection of an incident and one of the nine specialist agents.
- A Forge resolver sample-investigation function with deterministic domain checks for all nine agent IDs, returning the shared result envelope.
- Common Agent Workbench tabs for baseline, findings, remediation proposal, approval, post-state, comparison, verification and audit.
- Read-only Jira issue retrieval resolver using the current Atlassian user's permissions.
- Conservative keyword categorization; unknown issues remain in All Incidents.

## Requirements

- Node.js supported by the current Forge CLI and Vite versions.
- Forge CLI: npm install -g @forge/cli@latest.
- Atlassian account and JSM development site.

## Local build

From this directory:

\`\`\`bash
npm install
npm run build
npm run lint
forge lint
\`\`\`

## Register and deploy

The manifest currently contains a placeholder app ID. From this directory:

\`\`\`bash
forge login
forge register
forge deploy
forge install
\`\`\`

Run forge register exactly once for this app. It replaces the placeholder app ID. Do not re-register an existing app to troubleshoot deployment.

After install, open the JSM service project and locate the app queue page under the project queue Apps area, according to the installed module placement.

## JSM retrieval

Open the app and use Fetch JSM Incidents. A Jira project key may be supplied to limit the query; leave it blank to query issues visible to the current user. The resolver uses the signed-in user's Jira permissions and returns normalized issue summaries. Validate the exact API endpoint, scopes and issue visibility in the target development site.

## Limitations

The UI invokes a Forge resolver for deterministic sample investigations. The separate Python API also implements the nine domain rules for local testing; the frontend does not call that Python service. Neither path is an LLM-based AI reasoning provider. For live JSM issues, the resolver retrieves ticket content but does not have domain telemetry, so it reports intake evidence and missing connector limitations. No LLM provider, live telemetry connectors, approval authorization, JSM write-back or live remediation is enabled. Frontend approval controls are demonstration-only and must not be used to authorize real changes.
