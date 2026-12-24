from pathlib import Path

from fastapi import APIRouter, Depends

from app.api.schemas import Health
from app.core.config import Settings, get_settings

router = APIRouter()


@router.get("/healthz", response_model=Health)
def healthz(settings: Settings = Depends(get_settings)) -> Health:
    return Health(
        status="ok",
        llm_provider=settings.llm_provider,
        demo_db_ready=Path(settings.demo_db_path).exists(),
    )
