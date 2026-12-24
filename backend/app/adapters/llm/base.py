"""Port for the language model. The pipeline only ever sees this interface."""

from typing import Protocol

from app.domain.models import SchemaSlice, SqlPlan


class LLMClient(Protocol):
    def plan_sql(self, question: str, schema: SchemaSlice, *, error: str | None = None) -> SqlPlan:
        """Return a SqlPlan for the question. `error` is set on repair attempts."""
        ...
