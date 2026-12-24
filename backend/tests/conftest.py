import subprocess
import sys
from pathlib import Path

import pytest
from fastapi.testclient import TestClient

from app.core.config import get_settings


@pytest.fixture(scope="session")
def demo_db(tmp_path_factory: pytest.TempPathFactory) -> Path:
    path = tmp_path_factory.mktemp("db") / "demo.duckdb"
    subprocess.run([sys.executable, "scripts/seed_demo.py", "--path", str(path)], check=True)
    return path


@pytest.fixture
def client(demo_db: Path, monkeypatch: pytest.MonkeyPatch) -> TestClient:
    monkeypatch.setenv("DEMO_DB_PATH", str(demo_db))
    monkeypatch.setenv("LLM_PROVIDER", "fake")
    get_settings.cache_clear()
    from app.main import create_app

    return TestClient(create_app())
