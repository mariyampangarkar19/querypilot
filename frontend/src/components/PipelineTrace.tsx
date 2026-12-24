import type { StageName, StageStatus, StageTrace } from "../lib/types";

// Stage 1 builds the first four. The rest light up as later phases ship.
const STAGES: { name: StageName; label: string; phase: number }[] = [
  { name: "retrieve", label: "Retrieve", phase: 1 },
  { name: "plan", label: "Plan SQL", phase: 1 },
  { name: "validate", label: "Validate", phase: 1 },
  { name: "execute", label: "Execute", phase: 1 },
  { name: "chart", label: "Chart", phase: 2 },
  { name: "explain", label: "Explain", phase: 2 },
  { name: "check", label: "Check claims", phase: 3 },
];

const STYLE: Record<StageStatus | "pending" | "later", string> = {
  ok: "border-fact bg-fact-soft text-fact",
  failed: "border-unsupported bg-unsupported-soft text-unsupported",
  not_built: "border-interp bg-interp-soft text-interp",
  skipped: "border-line bg-paper text-muted",
  pending: "border-line bg-panel text-muted",
  later: "border-dashed border-line bg-transparent text-muted/60",
};

const ICON: Partial<Record<StageStatus, string>> = { ok: "✓", failed: "✕", not_built: "…" };

export function PipelineTrace({ trace, loading }: { trace: StageTrace[]; loading: boolean }) {
  const byStage = new Map(trace.map((t) => [t.stage, t]));
  return (
    <ol className="flex flex-wrap items-center gap-1.5" aria-label="Pipeline">
      {STAGES.map((s, i) => {
        const t = byStage.get(s.name);
        const stopped = !loading && trace.length > 0;
        const key = t ? t.status : s.phase > 1 || stopped ? "later" : "pending";
        const running = loading && !t && s.phase === 1;
        return (
          <li key={s.name} className="flex items-center gap-1.5">
            <span
              className={`flex items-center gap-1 rounded-md border px-2 py-1 text-xs font-medium ${STYLE[key]} ${
                running ? "animate-pulse" : ""
              }`}
              title={
                t?.detail ?? (s.phase > 1 ? `Arrives in phase ${s.phase}` : undefined)
              }
            >
              {t && ICON[t.status] && <span aria-hidden>{ICON[t.status]}</span>}
              {s.label}
              {t?.elapsed_ms != null && (
                <span className="font-normal opacity-70 tabular-nums">{t.elapsed_ms} ms</span>
              )}
            </span>
            {i < STAGES.length - 1 && <span className="text-line">→</span>}
          </li>
        );
      })}
    </ol>
  );
}
