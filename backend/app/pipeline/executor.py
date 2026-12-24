"""Stage: execute. Run validated SQL on the read-only target."""

from app.adapters.targets.base import TargetDatabase
from app.domain.models import QueryResult, ValidatedSql


def execute(
    target: TargetDatabase, sql: ValidatedSql, row_limit: int, timeout_s: int
) -> QueryResult:
    # The adapter does the real work (see DuckDBTarget.run_select TODO).
    return target.run_select(sql.sql, row_limit=row_limit, timeout_s=timeout_s)
