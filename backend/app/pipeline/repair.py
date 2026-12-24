"""Stage: repair (phase 3). Feed the validator or DB error back to the planner.

Bounded loop: at most settings.max_repair_attempts extra tries, each recorded as
an Attempt so the UI and query_attempts table can show what was tried.
Stage 1 can skip repair: on failure, return status="failed" with the error.
"""
