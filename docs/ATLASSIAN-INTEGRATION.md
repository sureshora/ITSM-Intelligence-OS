# Atlassian Forge Integration

## Current implementation choice

The initial Atlassian surface is a Jira Service Management `jiraServiceManagement:queuePage` module using Forge Custom UI with a React/Vite static resource. This gives the operator a full workbench UI rather than limiting the interface to basic UI Kit components.

The Forge app manifest is at `frontend/forge-app/manifest.yml`. Its app ID is intentionally a valid-format placeholder until the repository owner registers the app with Forge CLI.

## Register and validate

From `frontend/forge-app`:

```bash
npm install -g @forge/cli@latest
forge login
forge register
```

Registration assigns the actual Atlassian app ID and updates the manifest. Do not re-register an already registered app unless creating a separate Forge app identity is intentional.

Then:

```bash
cd static/agent-workbench
npm install
npm run build
cd ../..
forge lint
forge deploy
forge install --demo-site
```

For an existing development site, use `forge install` and select that site. Use `forge tunnel` for iterative development.

## Initial module scope

The queue page initially displays the Agent Workbench prototype. No Atlassian API scopes are requested in the first static UI scaffold. Add only the exact scopes needed when implementing Jira Service Management issue reads/writes. Revalidate least privilege and the current manifest schema before each integration milestone.

## Rovo roadmap

Rovo agent modules are a separate integration milestone. A Rovo bonus-prize claim must be supported by the actual app manifest and a working agent/skill/action integration. Do not claim Rovo integration based only on a Forge app or a mock UI.

## Official references

- [Build a Custom UI app in Jira Service Management](https://developer.atlassian.com/platform/forge/build-a-custom-ui-app-in-jira-service-management/)
- [Forge manifest reference](https://developer.atlassian.com/platform/forge/manifest-reference/)
- [Forge Node.js runtime](https://developer.atlassian.com/platform/forge/function-reference/nodejs-runtime/)
- [Forge CLI register command](https://developer.atlassian.com/platform/forge/cli-reference/register/)

The Forge app currently remains a source scaffold. It has not yet been registered, built, deployed or installed on an Atlassian site.
