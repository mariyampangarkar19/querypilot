"""Port for the user's database (the *target* database, read-only).

Never confuse this with the app database (QueryPilot's own state).
"""

from typing import Protocol

from app.domain.models import Dialect, QueryResult, Table


class TargetDatabase(Protocol):
    dialect: Dialect

    def list_tables(self) -> list[Table]:
        """Every table with its columns, types and a few sample values."""
        ...

    def run_select(self, sql: str, *, row_limit: int, timeout_s: int) -> QueryResult:
        """Run already-validated SQL on a read-only connection."""
        ...
