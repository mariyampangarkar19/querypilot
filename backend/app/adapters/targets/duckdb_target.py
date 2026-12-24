"""DuckDB target: the zero-setup demo database.

The file is opened with read_only=True, so even a validator bug cannot write.
"""

import duckdb

from app.core.errors import StageNotImplemented
from app.domain.models import Column, Dialect, QueryResult, Table

SAMPLE_VALUES = 3


class DuckDBTarget:
    dialect: Dialect = "duckdb"

    def __init__(self, path: str) -> None:
        self.path = path

    def _connect(self) -> duckdb.DuckDBPyConnection:
        return duckdb.connect(self.path, read_only=True)

    def list_tables(self) -> list[Table]:
        with self._connect() as con:
            names = [
                r[0]
                for r in con.execute(
                    "SELECT table_name FROM information_schema.tables "
                    "WHERE table_schema = 'main' ORDER BY table_name"
                ).fetchall()
            ]
            tables: list[Table] = []
            for name in names:
                cols = con.execute(
                    "SELECT column_name, data_type FROM information_schema.columns "
                    "WHERE table_name = ? ORDER BY ordinal_position",
                    [name],
                ).fetchall()
                columns = []
                for col_name, data_type in cols:
                    # Identifiers come from information_schema, not from the user.
                    samples = con.execute(
                        f'SELECT DISTINCT "{col_name}" FROM "{name}" '
                        f'WHERE "{col_name}" IS NOT NULL LIMIT {SAMPLE_VALUES}'
                    ).fetchall()
                    columns.append(
                        Column(
                            name=col_name,
                            data_type=data_type,
                            sample_values=[str(s[0]) for s in samples],
                        )
                    )
                count = con.execute(f'SELECT count(*) FROM "{name}"').fetchone()
                tables.append(
                    Table(name=name, columns=columns, row_count=int(count[0]) if count else None)
                )
            return tables

    def run_select(self, sql: str, *, row_limit: int, timeout_s: int) -> QueryResult:
        # TODO(stage 1, executor):
        #   1. open self._connect() (read-only)
        #   2. enforce timeout_s (DuckDB: run in a thread and call con.interrupt() on timeout)
        #   3. fetch at most row_limit + 1 rows so you can set `truncated`
        #   4. build ResultColumn list from cursor.description
        #   5. measure elapsed_ms with time.perf_counter()
        #   6. wrap duckdb.Error in app.core.errors.ExecutionFailed (the repair stage reads it)
        raise StageNotImplemented("execute")
