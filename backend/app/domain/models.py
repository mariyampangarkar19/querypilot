"""Pure domain types. No FastAPI, database or LLM imports allowed here.

Each pipeline stage takes one of these and returns another, so stages can be
tested alone (see docs/ARCHITECTURE.md, "The ask pipeline").
"""

from typing import Any, Literal

from pydantic import BaseModel, Field

Dialect = Literal["duckdb", "postgres"]
StageName = Literal[
    "retrieve", "plan", "validate", "execute", "repair", "chart", "explain", "check"
]
StageStatus = Literal["ok", "failed", "skipped", "not_built"]


class Column(BaseModel):
    name: str
    data_type: str
    sample_values: list[Any] = Field(default_factory=list)


class Table(BaseModel):
    name: str
    columns: list[Column]
    row_count: int | None = None


class SchemaSlice(BaseModel):
    """The tables the planner is allowed to see for one question."""

    tables: list[Table]


class Connection(BaseModel):
    id: str
    name: str
    dialect: Dialect
    is_demo: bool = False


class Question(BaseModel):
    connection_id: str
    text: str = Field(min_length=3, max_length=500)


class SqlPlan(BaseModel):
    """What the planner (LLM) must return. Validated by code before anything runs it."""

    sql: str
    tables_used: list[str]
    assumptions: list[str] = Field(default_factory=list)
    answerable: bool = True
    refusal_reason: str | None = None


class ValidatedSql(BaseModel):
    """SQL that passed the validator: one SELECT, known tables, LIMIT added."""

    sql: str
    tables: list[str]
    limit_applied: int


class ResultColumn(BaseModel):
    name: str
    data_type: str


class QueryResult(BaseModel):
    columns: list[ResultColumn]
    rows: list[list[Any]]
    row_count: int
    truncated: bool = False
    elapsed_ms: int


class Attempt(BaseModel):
    attempt_no: int
    sql: str
    validator_ok: bool
    error: str | None = None


class StageTrace(BaseModel):
    """One line of the pipeline trace the UI shows."""

    stage: StageName
    status: StageStatus
    detail: str | None = None
    elapsed_ms: int | None = None


ClaimLabel = Literal["fact", "interpretation", "unsupported_causal"]


class Claim(BaseModel):
    text: str
    label: ClaimLabel
    evidence: dict[str, Any] | None = None


class AskResult(BaseModel):
    status: Literal["answered", "refused", "failed"]
    question: str
    plan: SqlPlan | None = None
    final_sql: str | None = None
    result: QueryResult | None = None
    attempts: list[Attempt] = Field(default_factory=list)
    trace: list[StageTrace] = Field(default_factory=list)
    chart_spec: dict[str, Any] | None = None  # phase 2: Vega-Lite spec
    claims: list[Claim] = Field(default_factory=list)  # phase 3
    message: str | None = None
