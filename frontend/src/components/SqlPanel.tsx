import { useState } from "react";
import { highlightSql } from "../lib/sql";
import type { Attempt, SqlPlan } from "../lib/types";

interface Props {
  sql: string;
  plan: SqlPlan | null;
  attempts: Attempt[];
}

export function SqlPanel({ sql, plan, attempts }: Props) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    await navigator.clipboard.writeText(sql);
    setCopied(true);
    setTimeout(() => setCopied(false), 1200);
  };

  return (
    <div className="space-y-4 p-4">
      <div className="relative">
        <pre className="overflow-x-auto rounded-lg border border-line bg-paper p-4 font-mono text-[13px] leading-relaxed">
          {highlightSql(sql)}
        </pre>
        <button
          onClick={copy}
          className="absolute top-2 right-2 rounded-md border border-line bg-panel px-2 py-0.5 text-xs text-muted hover:text-ink"
        >
          {copied ? "Copied" : "Copy"}
        </button>
      </div>

      {plan && plan.assumptions.length > 0 && (
        <div>
          <h4 className="mb-1 text-xs font-semibold tracking-wide text-muted uppercase">
            Assumptions
          </h4>
          <ul className="list-disc space-y-0.5 pl-5 text-sm">
            {plan.assumptions.map((a) => (
              <li key={a}>{a}</li>
            ))}
          </ul>
        </div>
      )}

      {attempts.some((a) => !a.validator_ok || a.error) && (
        <div>
          <h4 className="mb-1 text-xs font-semibold tracking-wide text-muted uppercase">Attempts</h4>
          <ul className="space-y-2">
            {attempts.map((a) => (
              <li key={a.attempt_no} className="rounded-md border border-line p-2 text-xs">
                <div className="mb-1 font-medium">
                  #{a.attempt_no} {a.validator_ok ? "passed validation" : "blocked by validator"}
                </div>
                <code className="block font-mono text-muted">{a.sql}</code>
                {a.error && <div className="mt-1 text-unsupported">{a.error}</div>}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
