// Mirrors backend/app/domain/models.py. Keep the two in step.
// Later: generate this file from the FastAPI OpenAPI schema (openapi-typescript).

export type Dialect = "duckdb" | "postgres";
export type StageName =
  | "retrieve"
  | "plan"
  | "validate"
  | "execute"
  | "repair"
  | "chart"
  | "explain"
  | "check";
export type StageStatus = "ok" | "failed" | "skipped" | "not_built";
export type ClaimLabel = "fact" | "interpretation" | "unsupported_causal";

export interface Column {
  name: string;
  data_type: string;
  sample_values: string[];
}

export interface Table {
  name: string;
  columns: Column[];
  row_count: number | null;
}

export interface Connection {
  id: string;
  name: string;
  dialect: Dialect;
  is_demo: boolean;
}

export interface ConnectionWithSchema {
  connection: Connection;
  tables: Table[];
}

export interface SqlPlan {
  sql: string;
  tables_used: string[];
  assumptions: string[];
  answerable: boolean;
  refusal_reason: string | null;
}

export interface QueryResult {
  columns: { name: string; data_type: string }[];
  rows: unknown[][];
  row_count: number;
  truncated: boolean;
  elapsed_ms: number;
}

export interface Attempt {
  attempt_no: number;
  sql: string;
  validator_ok: boolean;
  error: string | null;
}

export interface StageTrace {
  stage: StageName;
  status: StageStatus;
  detail: string | null;
  elapsed_ms: number | null;
}

export interface Claim {
  text: string;
  label: ClaimLabel;
  evidence: Record<string, unknown> | null;
}

export interface AskResult {
  status: "answered" | "refused" | "failed";
  question: string;
  plan: SqlPlan | null;
  final_sql: string | null;
  result: QueryResult | null;
  attempts: Attempt[];
  trace: StageTrace[];
  chart_spec: Record<string, unknown> | null;
  claims: Claim[];
  message: string | null;
}
