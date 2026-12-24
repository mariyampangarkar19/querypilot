import { useState, type FormEvent } from "react";

interface Props {
  examples: string[];
  loading: boolean;
  onAsk: (q: string) => void;
}

export function QuestionBox({ examples, loading, onAsk }: Props) {
  const [text, setText] = useState("");

  const submit = (e?: FormEvent) => {
    e?.preventDefault();
    const q = text.trim();
    if (q.length >= 3 && !loading) onAsk(q);
  };

  return (
    <form onSubmit={submit} className="rounded-xl border border-line bg-panel p-3 shadow-sm">
      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) submit();
        }}
        rows={2}
        maxLength={500}
        placeholder="Ask a question about your data, e.g. which products earn the most?"
        className="w-full resize-none bg-transparent px-1 text-[15px] leading-relaxed placeholder:text-muted focus:outline-none"
        aria-label="Question"
      />
      <div className="mt-2 flex items-end gap-3">
        <div className="flex flex-1 flex-wrap gap-2">
        {examples.map((q) => (
          <button
            key={q}
            type="button"
            onClick={() => {
              setText(q);
              onAsk(q);
            }}
            className="rounded-full border border-line px-3 py-1 text-xs text-muted hover:border-pilot hover:text-pilot"
          >
            {q}
          </button>
        ))}
        </div>
        <button
          type="submit"
          title="Ctrl + Enter"
          disabled={loading || text.trim().length < 3}
          className="shrink-0 rounded-lg bg-pilot px-4 py-1.5 text-sm font-medium text-white disabled:opacity-40"
        >
          {loading ? "Thinking…" : "Ask"}
        </button>
      </div>
    </form>
  );
}
