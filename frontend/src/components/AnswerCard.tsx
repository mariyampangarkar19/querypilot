import { useState } from "react";
import type { AskResult } from "../lib/types";
import { ClaimList } from "./ClaimList";
import { ResultTable } from "./ResultTable";
import { SqlPanel } from "./SqlPanel";

type Tab = "result" | "sql" | "explain";

export function AnswerCard({ answer }: { answer: AskResult }) {
  const [tab, setTab] = useState<Tab>("result");
  const sql = answer.final_sql ?? answer.plan?.sql ?? "";

  if (answer.status !== "answered") {
    const notBuilt = answer.trace.at(-1)?.status === "not_built";
    const tone =
      answer.status === "refused" || notBuilt
        ? "border-interp/40 bg-interp-soft"
        : "border-unsupported/40 bg-unsupported-soft";
    return (
      <section className={`rounded-xl border p-4 ${tone}`}>
        <h3 className="text-sm font-semibold">
          {answer.status === "refused"
            ? "Can't answer that from this database"
            : notBuilt
              ? "This stage isn't built yet"
              : "Stopped before running"}
        </h3>
        <p className="mt-1 text-sm">{answer.message ?? answer.plan?.refusal_reason}</p>
        {sql && (
          <div className="mt-3 -mx-4 -mb-4 rounded-b-xl bg-panel">
            <SqlPanel sql={sql} plan={answer.plan} attempts={answer.attempts} />
          </div>
        )}
      </section>
    );
  }

  const tabs: { id: Tab; label: string }[] = [
    { id: "result", label: `Result${answer.result ? ` · ${answer.result.row_count}` : ""}` },
    { id: "sql", label: "SQL" },
    { id: "explain", label: "Explanation" },
  ];

  return (
    <section className="overflow-hidden rounded-xl border border-line bg-panel shadow-sm">
      <div className="flex items-center gap-1 border-b border-line px-2">
        {tabs.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`-mb-px border-b-2 px-3 py-2.5 text-sm ${
              tab === t.id ? "border-pilot font-medium text-pilot" : "border-transparent text-muted hover:text-ink"
            }`}
          >
            {t.label}
          </button>
        ))}
        {answer.result && (
          <span className="ml-auto pr-3 text-xs text-muted tabular-nums">
            {answer.result.elapsed_ms} ms{answer.result.truncated ? " · truncated" : ""}
          </span>
        )}
      </div>
      {tab === "result" && answer.result && <ResultTable result={answer.result} />}
      {tab === "sql" && <SqlPanel sql={sql} plan={answer.plan} attempts={answer.attempts} />}
      {tab === "explain" && <ClaimList claims={answer.claims} />}
      {/* Phase 2: <Chart spec={answer.chart_spec} /> above the table (Vega-Lite via vega-embed, lazy-loaded). */}
    </section>
  );
}
