"""Stage: validate. Parser-enforced safety; never trust the prompt to do this.

Rules live in app/domain/policies.py. Tests that describe the expected behaviour
are in tests/pipeline/test_validator.py (currently skipped): un-skip them as you go.
"""

from app.core.errors import StageNotImplemented
from app.domain.models import Dialect, SqlPlan, ValidatedSql


def validate(
    plan: SqlPlan, known_tables: set[str], dialect: Dialect, row_limit: int
) -> ValidatedSql:
    # TODO(stage 1, validator), using sqlglot:
    #   1. reject empty SQL or len > policies.MAX_SQL_LENGTH
    #   2. statements = sqlglot.parse(plan.sql, read=dialect); reject if len != 1
    #   3. reject unless the root is exp.Select (or a Union of Selects / a CTE ending in one)
    #   4. walk the tree: reject any node type in FORBIDDEN_NODES and any
    #      function in FORBIDDEN_FUNCTIONS
    #   5. every exp.Table name must be in known_tables (CTE names count as known)
    #   6. add LIMIT row_limit when missing, or lower a bigger LIMIT to row_limit
    #   7. return ValidatedSql(sql=tree.sql(dialect=dialect), tables=..., limit_applied=...)
    # On any rejection raise app.core.errors.ValidationFailed with a clear reason;
    # the reason is shown in the UI and fed to the repair stage.
    raise StageNotImplemented("validate")
