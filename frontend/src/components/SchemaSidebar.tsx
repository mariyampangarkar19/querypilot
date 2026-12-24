import { useState } from "react";
import type { Table } from "../lib/types";

interface Props {
  tables: Table[];
  highlight: string[];
  error: string | null;
}

export function SchemaSidebar({ tables, highlight, error }: Props) {
  const [open, setOpen] = useState<Record<string, boolean>>({});

  return (
    <aside className="hidden w-64 shrink-0 overflow-y-auto border-r border-line bg-panel md:block">
      <div className="px-4 pt-4 pb-2 text-[11px] font-semibold tracking-wider text-muted uppercase">
        Schema
      </div>
      {error && <p className="px-4 py-2 text-sm text-unsupported">{error}</p>}
      <ul className="pb-4">
        {tables.map((t) => {
          const isOpen = open[t.name] ?? false;
          const used = highlight.includes(t.name);
          return (
            <li key={t.name}>
              <button
                onClick={() => setOpen({ ...open, [t.name]: !isOpen })}
                className={`flex w-full items-center gap-2 px-4 py-1.5 text-left text-sm hover:bg-paper ${
                  used ? "text-pilot" : ""
                }`}
                aria-expanded={isOpen}
              >
                <span className={`text-[10px] text-muted transition ${isOpen ? "rotate-90" : ""}`}>
                  ▶
                </span>
                <span className="font-mono font-medium">{t.name}</span>
                {used && <span className="h-1.5 w-1.5 rounded-full bg-pilot" title="Used in query" />}
                <span className="ml-auto text-xs text-muted tabular-nums">
                  {t.row_count?.toLocaleString() ?? ""}
                </span>
              </button>
              {isOpen && (
                <ul className="mb-1 ml-8 border-l border-line">
                  {t.columns.map((c) => (
                    <li
                      key={c.name}
                      className="flex items-baseline gap-2 py-0.5 pr-4 pl-3 text-xs"
                      title={c.sample_values.length ? `e.g. ${c.sample_values.join(", ")}` : undefined}
                    >
                      <span className="font-mono">{c.name}</span>
                      <span className="ml-auto truncate font-mono text-[10px] text-muted">
                        {c.data_type.toLowerCase()}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </li>
          );
        })}
      </ul>
    </aside>
  );
}
