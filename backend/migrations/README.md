# Migrations (phase 2)

Alembic lives here once the app database exists:

```bash
uv add sqlalchemy[asyncio] asyncpg alembic
uv run alembic init -t async migrations
```

The first migration creates the tables in docs/ARCHITECTURE.md, "Database plan".
Run Postgres locally with `docker compose -f infra/docker-compose.yml up db`.
