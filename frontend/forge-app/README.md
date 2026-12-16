# Atlassian Forge App

This directory contains the Atlassian-facing UI for ITSM Intelligence OS: a Custom UI React workbench embedded in Jira Service Management.

## Requirements
- Node.js supported by the installed Vite toolchain.
- Latest Forge CLI: `npm install -g @forge/cli@latest`.
- An Atlassian account and a development site or Forge demo site.

## Register this repository as a Forge app
The manifest contains a placeholder app ID. From this directory:

```bash
npm install -g @forge/cli@latest
forge login
forge register
```

The `forge register` command registers the app and replaces the placeholder ID in `manifest.yml`. Do not run `forge register` again for an already registered app unless you intentionally want a new app ID; re-registering can disconnect existing environments and stored app data.

## Build the Custom UI
```bash
cd static/agent-workbench
npm install
npm run build
cd ../..
forge lint
forge deploy
forge install --demo-site
```

If you already have a development site, use `forge install` and select it. Use `forge tunnel` during development.

## Current implementation status
- Interactive nine-agent directory and shared workbench navigation.
- Overview, original-data, findings, remediation-plan, approval-state, corrected-data placeholder, before/after proposal comparison, verification placeholder and audit timeline.
- All visible records and metrics are synthetic illustrative preview content.
- Approval and execution are deliberately disabled in this static preview.
- No Jira API calls, backend API integration, persistent storage or live remediation are implemented yet.

The next milestone is to connect the UI to the versioned backend contract and replace illustrative metrics and rows with API-backed sample run data.
