"""Fake LLM: canned plans for the demo questions. Free, offline, used in tests.

Add an entry here whenever you add a question to evals/datasets/demo_questions.jsonl
that a test depends on.
"""

from app.domain.models import SchemaSlice, SqlPlan

CANNED: dict[str, SqlPlan] = {
    "how many customers do we have?": SqlPlan(
        sql="SELECT count(*) AS customers FROM customers",
        tables_used=["customers"],
    ),
    "top 5 products by revenue": SqlPlan(
        sql=(
            "SELECT p.name, sum(oi.quantity * oi.unit_price) AS revenue "
            "FROM order_items oi JOIN products p ON p.id = oi.product_id "
            "GROUP BY p.name ORDER BY revenue DESC LIMIT 5"
        ),
        tables_used=["order_items", "products"],
        assumptions=["Revenue = quantity x unit price, before refunds."],
    ),
}


class FakeLLM:
    def plan_sql(self, question: str, schema: SchemaSlice, *, error: str | None = None) -> SqlPlan:
        plan = CANNED.get(question.strip().lower())
        if plan is None:
            return SqlPlan(
                sql="",
                tables_used=[],
                answerable=False,
                refusal_reason="The fake LLM only knows the canned demo questions.",
            )
        return plan
