import type { QueryResult } from "../lib/types";

const NUMERIC = /int|decimal|double|float|real|numeric|bigint/i;

function fmt(v: unknown, type: string): string {
  if (v === null || v === undefined) return "null";
  if (typeof v === "number" && NUMERIC.test(type))
    return v.toLocaleString(undefined, { maximumFractionDigits: 2 });
  return String(v);
}

export function ResultTable({ result }: { result: QueryResult }) {
  if (result.row_count === 1 && result.columns.length === 1) {
    const col = result.columns[0];
    return (
      <div className="px-5 py-6">
        <div className="text-xs tracking-wide text-muted uppercase">{col.name}</div>
        <div className="mt-1 text-4xl font-semibold tabular-nums">
          {fmt(result.rows[0][0], col.data_type)}
        </div>
      </div>
    );
  }
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-line bg-paper text-left">
            {result.columns.map((c) => (
              <th
                key={c.name}
                className={`px-4 py-2 font-medium whitespace-nowrap ${
                  NUMERIC.test(c.data_type) ? "text-right" : ""
                }`}
              >
                {c.name}
                <span className="ml-1.5 font-mono text-[10px] font-normal text-muted">
                  {c.data_type.toLowerCase()}
                </span>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {result.rows.map((row, r) => (
            <tr key={r} className="border-b border-line/60 last:border-0 hover:bg-paper/60">
              {row.map((v, c) => (
                <td
                  key={c}
                  className={`px-4 py-1.5 whitespace-nowrap ${
                    NUMERIC.test(result.columns[c].data_type) ? "text-right tabular-nums" : ""
                  } ${v === null ? "text-muted italic" : ""}`}
                >
                  {fmt(v, result.columns[c].data_type)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
