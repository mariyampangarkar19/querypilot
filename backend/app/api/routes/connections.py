from fastapi import APIRouter, Depends

from app.api.deps import DEMO_CONNECTION, get_target
from app.api.schemas import ConnectionWithSchema
from app.core.config import Settings, get_settings
from app.domain.models import Connection

router = APIRouter(prefix="/connections", tags=["connections"])


@router.get("", response_model=list[Connection])
def list_connections() -> list[Connection]:
    # Phase 2: user connections from the app DB, plus the demo.
    return [DEMO_CONNECTION]


@router.get("/{connection_id}/schema", response_model=ConnectionWithSchema)
def get_schema(
    connection_id: str, settings: Settings = Depends(get_settings)
) -> ConnectionWithSchema:
    target = get_target(connection_id, settings)
    return ConnectionWithSchema(connection=DEMO_CONNECTION, tables=target.list_tables())


# TODO(phase 2): POST /connections — register a Postgres DSN, encrypt it, index its schema.
