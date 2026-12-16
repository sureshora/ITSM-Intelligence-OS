# Shared Platform Contracts

This directory contains technology-neutral contracts consumed by the Python backend, Forge frontend, tests and export/reporting services.

- `schemas/`: versioned JSON Schemas for agent runs, findings, actions, approvals, differences, verification and audit events.
- `comparison/`: normalized before/after change semantics for tabular, metric, configuration and workflow sources.
- `audit/`: event names and metadata conventions.

Any breaking contract change requires a schema version update and migration notes. Frontend and backend must validate against the same checked-in schemas.
