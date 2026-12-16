# Atlassian Forge App

This directory will contain the Atlassian Forge application and React-based Agent Workbench.

Initial implementation requirements:
- Validate the current Forge app/module format and supported UI framework against Atlassian's current documentation.
- Integrate with Jira Service Management as the initial ITSM product.
- Keep backend API calls behind a typed client and secure Forge resolver/API boundary.
- Do not place backend secrets in frontend code or Forge static assets.
- Implement one shared workbench driven by the versioned agent-result contract.
- Clearly label sample data and simulated execution.

The Forge manifest and runnable scaffold are added in the next implementation milestone after the module choice is validated.
