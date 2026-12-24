"""Dependency wiring: the only place that picks concrete adapters."""

from pathlib import Path

from fastapi import Depends, HTTPException

from app.adapters.llm.anthropic_client import AnthropicLLM
from app.adapters.llm.base import LLMClient
from app.adapters.llm.fake import FakeLLM
from app.adapters.targets.base import TargetDatabase
from app.adapters.targets.duckdb_target import DuckDBTarget
from app.core.config import Settings, get_settings
from app.domain.models import Connection

DEMO_CONNECTION = Connection(id="demo", name="Demo shop (DuckDB)", dialect="duckdb", is_demo=True)


def get_llm(settings: Settings = Depends(get_settings)) -> LLMClient:
    if settings.llm_provider == "anthropic":
        return AnthropicLLM(settings.anthropic_api_key, settings.llm_model)
    return FakeLLM()


def get_target(connection_id: str, settings: Settings) -> TargetDatabase:
    # Phase 2: look up user connections in the app DB and decrypt the DSN.
    if connection_id != DEMO_CONNECTION.id:
        raise HTTPException(404, f"Unknown connection '{connection_id}'")
    if not Path(settings.demo_db_path).exists():
        raise HTTPException(503, "Demo database missing. Run: uv run python scripts/seed_demo.py")
    return DuckDBTarget(settings.demo_db_path)
