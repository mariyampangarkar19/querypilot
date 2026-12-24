import type { Connection } from "../lib/types";

interface Props {
  connections: Connection[];
  activeId: string;
  onSelect: (id: string) => void;
  mode: "mock" | "live";
}

export function Header({ connections, activeId, onSelect, mode }: Props) {
  return (
    <header className="flex h-14 shrink-0 items-center gap-4 border-b border-line bg-panel px-5">
      <div className="flex items-center gap-2">
        <svg viewBox="0 0 32 32" className="h-7 w-7" aria-hidden>
          <rect width="32" height="32" rx="8" className="fill-pilot" />
          <path d="M9 21.5 16 8l7 13.5-7-3.2z" fill="#fff" />
        </svg>
        <span className="text-[15px] font-semibold tracking-tight">QueryPilot</span>
      </div>

      <div className="mx-2 h-6 w-px bg-line" />

      <label className="flex items-center gap-2 text-sm text-muted">
        <span>Database</span>
        <select
          value={activeId}
          onChange={(e) => onSelect(e.target.value)}
          className="rounded-md border border-line bg-paper px-2 py-1 text-sm text-ink focus:outline-2 focus:outline-pilot"
        >
          {connections.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
      </label>
      {/* Phase 2: "Add connection" button opening a DSN form (POST /connections). */}

      <div className="ml-auto flex items-center gap-3 text-xs">
        <span
          className={`rounded-full px-2.5 py-1 font-medium ${
            mode === "mock" ? "bg-interp-soft text-interp" : "bg-fact-soft text-fact"
          }`}
          title={mode === "mock" ? "Canned answers, no backend" : "Talking to the FastAPI backend"}
        >
          {mode === "mock" ? "Mock data" : "Live API"}
        </span>
        <span className="flex items-center gap-1.5 text-muted">
          <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" aria-hidden>
            <path
              d="M8 1.5 2.5 3.8v4c0 3.2 2.3 5.6 5.5 6.7 3.2-1.1 5.5-3.5 5.5-6.7v-4z"
              className="fill-none stroke-current"
              strokeWidth="1.4"
            />
          </svg>
          Read-only
        </span>
      </div>
    </header>
  );
}
