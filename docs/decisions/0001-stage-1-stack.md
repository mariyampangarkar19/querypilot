# 0001: Stage 1 stack (cheap, fast, simple)

Date: 2026-12-24 · Status: accepted

## Context

Stage 1 is "NL to SQL": pick a database, generate SQL, validate it, run it read-only, show it.
The goal is the cheapest and fastest setup that still keeps the v1 architecture intact.

## Decision

| Area | v1 plan | Stage 1 choice | Why |
|---|---|---|---|
| Frontend | Next.js, shadcn/ui | **Vite + React + TypeScript + Tailwind v4** | No server needed for a single-page tool; instant dev server; deploys as static files for free (Vercel, Cloudflare Pages, GitHub Pages). API keys stay on the FastAPI side anyway. |
| UI data in dev | n/a | **Mock mode** (`VITE_API_MODE=mock`) | The UI runs and demos with no backend, so UI and backend work can happen separately. |
| Target DB | Postgres + DuckDB | **DuckDB demo first**, Postgres adapter stubbed | Zero install, file-based, opened `read_only=True`. |
| App DB | Postgres + pgvector | **None yet** (history in localStorage) | Stage 1 stores nothing. Postgres arrives with history in phase 2 (Neon free tier). |
| LLM | Claude behind `LLMClient` | Same, plus a **FakeLLM** default | Free offline runs and deterministic tests; set `LLM_PROVIDER=anthropic` for real calls. A small, cheap model is the default. |
| Charts | Vega-Lite | Deferred to phase 2 | Keeps the bundle small until charts exist. |
| Python tooling | uv | uv, ruff, mypy, pytest | Fast installs and one lockfile. |

## Consequences

- Hosting cost for stage 1 is zero: static UI plus a free-tier API (Render or Fly.io).
- If server rendering is ever needed, the React components move to Next.js unchanged.
- `frontend/src/lib/types.ts` mirrors `backend/app/domain/models.py` by hand for now; generate it from OpenAPI once the API settles.
