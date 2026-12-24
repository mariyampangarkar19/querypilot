"""Stage: plan. Ask the LLM for a SqlPlan. The LLM is an untrusted component."""

from app.adapters.llm.base import LLMClient
from app.domain.models import SchemaSlice, SqlPlan


def plan(llm: LLMClient, question: str, schema: SchemaSlice, error: str | None = None) -> SqlPlan:
    # The port does the model call. Keep this function thin: anything that
    # decides whether SQL is safe belongs in validator.py, not here.
    return llm.plan_sql(question, schema, error=error)
