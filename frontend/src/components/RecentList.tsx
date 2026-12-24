import type { HistoryItem } from "../lib/history";

const DOT = { answered: "bg-fact", refused: "bg-interp", failed: "bg-unsupported" };

interface Props {
  items: HistoryItem[];
  onPick: (q: string) => void;
  onClear: () => void;
}

export function RecentList({ items, onPick, onClear }: Props) {
  if (items.length === 0) return null;
  return (
    <section>
      <div className="mb-2 flex items-center">
        <h3 className="text-[11px] font-semibold tracking-wider text-muted uppercase">Recent</h3>
        <button onClick={onClear} className="ml-auto text-xs text-muted hover:text-ink">
          Clear
        </button>
      </div>
      <ul className="space-y-1">
        {items.map((h) => (
          <li key={h.question}>
            <button
              onClick={() => onPick(h.question)}
              className="flex w-full items-center gap-2 rounded-md px-2 py-1 text-left text-sm hover:bg-panel"
            >
              <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${DOT[h.status]}`} />
              <span className="truncate">{h.question}</span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
