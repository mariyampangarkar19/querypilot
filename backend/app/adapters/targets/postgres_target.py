"""Postgres target (after the DuckDB demo works).

Plan: connect with a dedicated role that has GRANT SELECT only,
default_transaction_read_only = on and statement_timeout = 10s.
Use psycopg 3 (`uv add "psycopg[binary]"`). Same interface as DuckDBTarget.
"""

from app.core.errors import StageNotImplemented
from app.domain.models import Dialect, QueryResult, Table


class PostgresTarget:
    dialect: Dialect = "postgres"

    def __init__(self, dsn: str) -> None:
        self.dsn = dsn

    def list_tables(self) -> list[Table]:
        raise StageNotImplemented("postgres target")

    def run_select(self, sql: str, *, row_limit: int, timeout_s: int) -> QueryResult:
        raise StageNotImplemented("postgres target")
