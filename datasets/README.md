# Datasets

Only synthetic, non-sensitive demonstration datasets belong in this directory.

Each dataset must include:
- dataset name, version and generating script;
- schema/data dictionary;
- synthetic-data notice;
- known seeded anomalies and expected findings;
- expected proposed actions and expected verification outcomes;
- license/provenance for any externally sourced schema or fixture.

Do not commit production exports, personal data, credentials, real incident logs or customer records. Large generated datasets should be reproducible from a script rather than committed unless required for a small test fixture.
