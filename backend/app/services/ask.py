"""Use case: answer one question. Wires the pipeline stages together.

Routes call this; this calls stages; stages call ports. Nothing here knows about HTTP.
"""

import time

from app.adapters.llm.base import LLMClient
from app.adapters.targets.base import TargetDatabase
from app.core.config import Settings
from app.core.errors import ExecutionFailed, StageNotImplemented, ValidationFailed
from app.domain.models import AskResult, Attempt, SqlPlan, StageName, StageTrace
from app.pipeline.executor import execute
from app.pipeline.planner import plan
from app.pipeline.retriever import retrieve
from app.pipeline.validator import validate


def _ms(start: float) -> int:
    return int((time.perf_counter() - start) * 1000)


def ask(question: str, target: TargetDatabase, llm: LLMClient, settings: Settings) -> AskResult:
    trace: list[StageTrace] = []
    attempts: list[Attempt] = []
    current: StageName = "retrieve"
    sql_plan: SqlPlan | None = None

    try:
        t = time.perf_counter()
        tables = target.list_tables()
        schema = retrieve(question, tables)
        trace.append(
            StageTrace(
                stage="retrieve",
                status="ok",
                detail=f"{len(schema.tables)} tables",
                elapsed_ms=_ms(t),
            )
        )

        current = "plan"
        t = time.perf_counter()
        sql_plan = plan(llm, question, schema)
        trace.append(StageTrace(stage="plan", status="ok", elapsed_ms=_ms(t)))
        if not sql_plan.answerable:
            return AskResult(
                status="refused",
                question=question,
                plan=sql_plan,
                trace=trace,
                message=sql_plan.refusal_reason,
            )

        current = "validate"
        t = time.perf_counter()
        validated = validate(
            sql_plan, {tb.name for tb in tables}, target.dialect, settings.row_limit
        )
        attempts.append(Attempt(attempt_no=1, sql=validated.sql, validator_ok=True))
        trace.append(StageTrace(stage="validate", status="ok", elapsed_ms=_ms(t)))

        current = "execute"
        t = time.perf_counter()
        result = execute(target, validated, settings.row_limit, settings.statement_timeout_s)
        trace.append(
            StageTrace(
                stage="execute", status="ok", detail=f"{result.row_count} rows", elapsed_ms=_ms(t)
            )
        )

        # TODO(phase 2): chart_picker.pick_chart(result), explainer
        # TODO(phase 3): repair loop on ValidationFailed/ExecutionFailed, claim_checker
        return AskResult(
            status="answered",
            question=question,
            plan=sql_plan,
            final_sql=validated.sql,
            result=result,
            attempts=attempts,
            trace=trace,
        )

    except StageNotImplemented as exc:
        trace.append(StageTrace(stage=current, status="not_built", detail=str(exc)))
        return AskResult(
            status="failed", question=question, trace=trace, message=str(exc), plan=sql_plan
        )
    except (ValidationFailed, ExecutionFailed) as exc:
        trace.append(StageTrace(stage=current, status="failed", detail=str(exc)))
        return AskResult(
            status="failed",
            question=question,
            trace=trace,
            attempts=attempts,
            message=str(exc),
            plan=sql_plan,
        )
