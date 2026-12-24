// Stage 1 keeps history in the browser. Phase 2 moves it to GET /queries.
const KEY = "querypilot.history.v1";
const MAX = 12;

export interface HistoryItem {
  question: string;
  status: "answered" | "refused" | "failed";
  at: number;
}

export function loadHistory(): HistoryItem[] {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? "[]") as HistoryItem[];
  } catch {
    return [];
  }
}

export function pushHistory(item: HistoryItem): HistoryItem[] {
  const next = [item, ...loadHistory().filter((h) => h.question !== item.question)].slice(0, MAX);
  localStorage.setItem(KEY, JSON.stringify(next));
  return next;
}

export function clearHistory(): void {
  localStorage.removeItem(KEY);
}
