"""Safety rules as plain data, so the validator and tests share one source.

These are enforced in code, never by asking the model to behave.
"""

# Only these top-level statement types may reach the target database.
ALLOWED_STATEMENTS = frozenset({"select"})

# Any of these anywhere in the parsed tree means reject.
FORBIDDEN_NODES = frozenset(
    {"insert", "update", "delete", "drop", "create", "alter", "merge", "copy", "attach", "pragma"}
)

# Functions that can read files or reach the network in DuckDB/Postgres.
FORBIDDEN_FUNCTIONS = frozenset(
    {
        "read_csv",
        "read_csv_auto",
        "read_parquet",
        "read_json",
        "read_text",
        "pg_read_file",
        "dblink",
    }
)

MAX_SQL_LENGTH = 5_000
