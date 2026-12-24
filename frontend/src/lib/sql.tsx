// Tiny SQL highlighter: enough for a read-only display, no dependency.
import type { ReactNode } from "react";

const KEYWORDS = new Set(
  "select from where join left right inner outer full on group by order having limit as and or not in is null distinct case when then else end with union all asc desc between like cast date interval over partition delete insert update drop create alter into values set".split(
    " ",
  ),
);
const TOKEN = /('(?:[^']|'')*')|(\b\d+(?:\.\d+)?\b)|([A-Za-z_][A-Za-z0-9_]*)(\s*\()?|(\s+|.)/g;

export function highlightSql(sql: string): ReactNode[] {
  const out: ReactNode[] = [];
  let m: RegExpExecArray | null;
  let i = 0;
  TOKEN.lastIndex = 0;
  while ((m = TOKEN.exec(sql)) !== null) {
    const [, str, num, word, paren, other] = m;
    if (str) out.push(<span key={i++} className="sql-str">{str}</span>);
    else if (num) out.push(<span key={i++} className="sql-num">{num}</span>);
    else if (word && KEYWORDS.has(word.toLowerCase()))
      out.push(<span key={i++} className="sql-kw">{word}</span>, paren ?? "");
    else if (word && paren)
      out.push(<span key={i++} className="sql-fn">{word}</span>, paren);
    else out.push(word ?? other ?? "");
  }
  return out;
}
