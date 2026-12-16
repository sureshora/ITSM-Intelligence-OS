from app.sample_data import AGENTS as DEFINITIONS

# All nine agents have deterministic sample-mode investigation rules.
# Sample readiness is not a claim of production connector or LLM availability.
AGENTS = [
    {**agent,"status":"sample_ready","execution_mode":"recommendation_only","live_connector":"not_configured"}
    for agent in DEFINITIONS
]
