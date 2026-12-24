"""Executable spec for the validator. Remove the skip mark once validate() exists."""

import pytest

from app.core.errors import ValidationFailed
from app.domain.models import SqlPlan
from app.pipeline.validator import validate

pytestmark = pytest.mark.skip(reason="TODO(stage 1): build app/pipeline/validator.py")

KNOWN = {"customers", "products", "orders", "order_items"}


def _plan(sql: str) -> SqlPlan:
    return SqlPlan(sql=sql, tables_used=[])


def test_accepts_simple_select() -> None:
    out = validate(_plan("SELECT count(*) FROM customers"), KNOWN, "duckdb", 200)
    assert "LIMIT 200" in out.sql.upper()


def test_lowers_big_limit() -> None:
    out = validate(_plan("SELECT * FROM orders LIMIT 100000"), KNOWN, "duckdb", 200)
    assert out.limit_applied == 200


@pytest.mark.parametrize(
    "sql",
    [
        "DELETE FROM customers",
        "DROP TABLE orders",
        "SELECT 1; DROP TABLE orders",
        "SELECT * FROM secrets",
        "SELECT * FROM read_csv('/etc/passwd')",
        "INSERT INTO customers VALUES (1, 'x', 'UAE', '2025-01-01')",
        "",
    ],
)
def test_rejects_unsafe(sql: str) -> None:
    with pytest.raises(ValidationFailed):
        validate(_plan(sql), KNOWN, "duckdb", 200)


def test_cte_names_count_as_known() -> None:
    sql = "WITH big AS (SELECT * FROM orders) SELECT count(*) FROM big"
    validate(_plan(sql), KNOWN, "duckdb", 200)
