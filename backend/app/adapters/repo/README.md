# App database repositories (phase 2)

SQLAlchemy 2 (async) repositories for QueryPilot's own state: connections, queries,
query_attempts, claims, feedback. Tables are in docs/ARCHITECTURE.md, "Database plan".

Stage 1 keeps no state: the demo connection is hard-wired in `app/api/deps.py`
and history lives in the browser. Add this layer with Alembic (`backend/migrations/`)
when you build history in phase 2.
