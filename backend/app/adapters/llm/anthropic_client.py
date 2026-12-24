"""Claude implementation of LLMClient.

TODO(stage 1, planner):
  1. Load the prompt from app/prompts/planner.v1.md and fill in the schema slice.
  2. Call the Messages API with the SqlPlan JSON schema as a tool / structured output,
     so the reply is always parseable. Model comes from settings.llm_model.
  3. Parse into SqlPlan with SqlPlan.model_validate(...). Never execute anything here.
  4. Log latency_ms, input/output tokens and cost_usd for every call.
Check the current Anthropic SDK docs for the exact structured-output call before writing it.
"""

from app.core.errors import StageNotImplemented
from app.domain.models import SchemaSlice, SqlPlan


class AnthropicLLM:
    def __init__(self, api_key: str, model: str) -> None:
        self.api_key = api_key
        self.model = model

    def plan_sql(self, question: str, schema: SchemaSlice, *, error: str | None = None) -> SqlPlan:
        raise StageNotImplemented("plan (Claude adapter)")
