"""Stage: chart (phase 2). Rules before LLM: deterministic, free, testable.

Suggested rules:
  - 1 row x 1 numeric column  -> big number ("kpi"), no chart
  - 1 date/time col + numeric -> line chart
  - 1 text col + numeric, <= 20 rows -> bar chart
  - anything else -> table only
Return a Vega-Lite spec dict, or None for "table".
"""

from typing import Any

from app.domain.models import QueryResult


def pick_chart(result: QueryResult) -> dict[str, Any] | None:
    return None  # phase 2
