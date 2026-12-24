"""HTTP request/response shapes. Kept separate from domain types on purpose,
so the API can change without touching pipeline code."""

from pydantic import BaseModel, Field

from app.domain.models import Connection, Table


class AskRequest(BaseModel):
    connection_id: str
    question: str = Field(min_length=3, max_length=500)


class ConnectionWithSchema(BaseModel):
    connection: Connection
    tables: list[Table]


class Health(BaseModel):
    status: str
    llm_provider: str
    demo_db_ready: bool
