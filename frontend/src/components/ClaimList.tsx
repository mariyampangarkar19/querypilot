import type { Claim, ClaimLabel } from "../lib/types";

const LABEL: Record<ClaimLabel, { text: string; cls: string }> = {
  fact: { text: "Fact", cls: "bg-fact-soft text-fact" },
  interpretation: { text: "Interpretation", cls: "bg-interp-soft text-interp" },
  unsupported_causal: { text: "Unsupported", cls: "bg-unsupported-soft text-unsupported" },
};

export function ClaimList({ claims }: { claims: Claim[] }) {
  if (claims.length === 0) {
    return (
      <p className="p-4 text-sm text-muted">
        Plain-language explanations arrive in phase 2, and fact / interpretation labels in phase 3.
      </p>
    );
  }
  return (
    <ul className="divide-y divide-line">
      {claims.map((c, i) => (
        <li key={i} className="flex items-start gap-3 px-4 py-2.5 text-sm">
          <span
            className={`mt-0.5 w-28 shrink-0 rounded px-2 py-0.5 text-center text-[11px] font-semibold ${LABEL[c.label].cls}`}
          >
            {LABEL[c.label].text}
          </span>
          <span className={c.label === "unsupported_causal" ? "text-muted line-through decoration-unsupported/40" : ""}>
            {c.text}
          </span>
        </li>
      ))}
    </ul>
  );
}
