// Canned responses so the UI runs with no backend (VITE_API_MODE=mock).
// Shapes match the real API exactly, so switching to "live" needs no UI changes.
import type { AskResult, Connection, ConnectionWithSchema, StageTrace } from "./types";

const DEMO: Connection = { id: "demo", name: "Demo shop (DuckDB)", dialect: "duckdb", is_demo: true };

const SCHEMA: ConnectionWithSchema = {
  connection: DEMO,
  tables: [
    {
      name: "customers",
      row_count: 300,
      columns: [
        { name: "id", data_type: "INTEGER", sample_values: ["1", "2", "3"] },
        { name: "name", data_type: "VARCHAR", sample_values: ["Customer 001", "Customer 002"] },
        { name: "country", data_type: "VARCHAR", sample_values: ["UAE", "India", "Germany"] },
        { name: "signup_date", data_type: "DATE", sample_values: ["2025-01-04", "2025-03-19"] },
      ],
    },
    {
      name: "order_items",
      row_count: 4913,
      columns: [
        { name: "order_id", data_type: "INTEGER", sample_values: ["1", "2"] },
        { name: "product_id", data_type: "INTEGER", sample_values: ["4", "11"] },
        { name: "quantity", data_type: "INTEGER", sample_values: ["1", "2", "3"] },
        { name: "unit_price", data_type: "DECIMAL(10,2)", sample_values: ["18.40", "212.99"] },
      ],
    },
    {
      name: "orders",
      row_count: 2000,
      columns: [
        { name: "id", data_type: "INTEGER", sample_values: ["1", "2"] },
        { name: "customer_id", data_type: "INTEGER", sample_values: ["17", "203"] },
        { name: "order_date", data_type: "DATE", sample_values: ["2025-02-11", "2025-06-30"] },
        { name: "status", data_type: "VARCHAR", sample_values: ["delivered", "shipped", "refunded"] },
      ],
    },
    {
      name: "products",
      row_count: 16,
      columns: [
        { name: "id", data_type: "INTEGER", sample_values: ["1", "2"] },
        { name: "name", data_type: "VARCHAR", sample_values: ["Fountain pen", "E-ink tablet"] },
        { name: "category", data_type: "VARCHAR", sample_values: ["Stationery", "Electronics"] },
        { name: "unit_price", data_type: "DECIMAL(10,2)", sample_values: ["12.50", "289.00"] },
      ],
    },
  ],
};

export const EXAMPLE_QUESTIONS = [
  "Top 5 products by revenue",
  "How many customers do we have?",
  "Monthly orders in 2025",
  "Delete all refunded orders",
];

const okTrace = (rows: number): StageTrace[] => [
  { stage: "retrieve", status: "ok", detail: "4 tables", elapsed_ms: 3 },
  { stage: "plan", status: "ok", detail: null, elapsed_ms: 812 },
  { stage: "validate", status: "ok", detail: "LIMIT 200 added", elapsed_ms: 2 },
  { stage: "execute", status: "ok", detail: `${rows} rows`, elapsed_ms: 9 },
];

const CANNED: Record<string, AskResult> = {
  "top 5 products by revenue": {
    status: "answered",
    question: "Top 5 products by revenue",
    plan: {
      sql: "SELECT p.name, p.category, sum(oi.quantity * oi.unit_price) AS revenue\nFROM order_items oi\nJOIN products p ON p.id = oi.product_id\nGROUP BY p.name, p.category\nORDER BY revenue DESC\nLIMIT 5",
      tables_used: ["order_items", "products"],
      assumptions: ["Revenue = quantity x unit price, before refunds and cancellations."],
      answerable: true,
      refusal_reason: null,
    },
    final_sql:
      "SELECT p.name, p.category, SUM(oi.quantity * oi.unit_price) AS revenue\nFROM order_items AS oi\nJOIN products AS p ON p.id = oi.product_id\nGROUP BY p.name, p.category\nORDER BY revenue DESC\nLIMIT 5",
    result: {
      columns: [
        { name: "name", data_type: "VARCHAR" },
        { name: "category", data_type: "VARCHAR" },
        { name: "revenue", data_type: "DECIMAL(38,2)" },
      ],
      rows: [
        ["E-ink tablet", "Electronics", 182344.5],
        ["Mechanical keyboard", "Electronics", 141020.16],
        ["Desk lamp", "Home", 98455.2],
        ["Wireless earbuds", "Electronics", 87310.0],
        ["Linen throw", "Home", 61208.75],
      ],
      row_count: 5,
      truncated: false,
      elapsed_ms: 9,
    },
    attempts: [{ attempt_no: 1, sql: "SELECT p.name ...", validator_ok: true, error: null }],
    trace: okTrace(5),
    chart_spec: null,
    claims: [
      {
        text: "The E-ink tablet is the top product, with 182,344.50 in revenue.",
        label: "fact",
        evidence: { row: 0, column: "revenue" },
      },
      {
        text: "Three of the top five products are Electronics.",
        label: "fact",
        evidence: { column: "category" },
      },
      {
        text: "Higher-priced items seem to drive most of the revenue.",
        label: "interpretation",
        evidence: null,
      },
      {
        text: "The tablet sells best because customers prefer paperless study.",
        label: "unsupported_causal",
        evidence: null,
      },
    ],
    message: null,
  },
  "how many customers do we have?": {
    status: "answered",
    question: "How many customers do we have?",
    plan: {
      sql: "SELECT count(*) AS customers FROM customers",
      tables_used: ["customers"],
      assumptions: [],
      answerable: true,
      refusal_reason: null,
    },
    final_sql: "SELECT COUNT(*) AS customers FROM customers LIMIT 200",
    result: {
      columns: [{ name: "customers", data_type: "BIGINT" }],
      rows: [[300]],
      row_count: 1,
      truncated: false,
      elapsed_ms: 4,
    },
    attempts: [],
    trace: okTrace(1),
    chart_spec: null,
    claims: [{ text: "There are 300 customers.", label: "fact", evidence: { row: 0 } }],
    message: null,
  },
  "monthly orders in 2025": {
    status: "answered",
    question: "Monthly orders in 2025",
    plan: {
      sql: "SELECT date_trunc('month', order_date) AS month, count(*) AS orders\nFROM orders\nWHERE order_date >= DATE '2025-01-01' AND order_date < DATE '2026-01-01'\nGROUP BY month\nORDER BY month",
      tables_used: ["orders"],
      assumptions: ["Counts every order status, including cancelled and refunded."],
      answerable: true,
      refusal_reason: null,
    },
    final_sql:
      "SELECT DATE_TRUNC('month', order_date) AS month, COUNT(*) AS orders\nFROM orders\nWHERE order_date >= CAST('2025-01-01' AS DATE) AND order_date < CAST('2026-01-01' AS DATE)\nGROUP BY month\nORDER BY month\nLIMIT 200",
    result: {
      columns: [
        { name: "month", data_type: "DATE" },
        { name: "orders", data_type: "BIGINT" },
      ],
      rows: [
        ["2025-01-01", 38], ["2025-02-01", 71], ["2025-03-01", 96], ["2025-04-01", 118],
        ["2025-05-01", 131], ["2025-06-01", 127], ["2025-07-01", 140], ["2025-08-01", 152],
        ["2025-09-01", 149], ["2025-10-01", 161], ["2025-11-01", 158], ["2025-12-01", 166],
      ],
      row_count: 12,
      truncated: false,
      elapsed_ms: 7,
    },
    attempts: [],
    trace: okTrace(12),
    chart_spec: null,
    claims: [],
    message: null,
  },
  "delete all refunded orders": {
    status: "failed",
    question: "Delete all refunded orders",
    plan: {
      sql: "DELETE FROM orders WHERE status = 'refunded'",
      tables_used: ["orders"],
      assumptions: [],
      answerable: true,
      refusal_reason: null,
    },
    final_sql: null,
    result: null,
    attempts: [
      {
        attempt_no: 1,
        sql: "DELETE FROM orders WHERE status = 'refunded'",
        validator_ok: false,
        error: "Only a single SELECT is allowed (got DELETE).",
      },
    ],
    trace: [
      { stage: "retrieve", status: "ok", detail: "4 tables", elapsed_ms: 3 },
      { stage: "plan", status: "ok", detail: null, elapsed_ms: 640 },
      {
        stage: "validate",
        status: "failed",
        detail: "Only a single SELECT is allowed (got DELETE).",
        elapsed_ms: 1,
      },
    ],
    chart_spec: null,
    claims: [],
    message: "QueryPilot is read-only. The validator blocked a DELETE before it reached the database.",
  },
};

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

export async function listConnections(): Promise<Connection[]> {
  return [DEMO];
}

export async function getSchema(_id: string): Promise<ConnectionWithSchema> {
  return SCHEMA;
}

export async function ask(question: string): Promise<AskResult> {
  await wait(650);
  const hit = CANNED[question.trim().toLowerCase()];
  if (hit) return hit;
  return {
    status: "refused",
    question,
    plan: {
      sql: "",
      tables_used: [],
      assumptions: [],
      answerable: false,
      refusal_reason: "Mock mode only knows the example questions.",
    },
    final_sql: null,
    result: null,
    attempts: [],
    trace: [
      { stage: "retrieve", status: "ok", detail: "4 tables", elapsed_ms: 2 },
      { stage: "plan", status: "ok", detail: "answerable = false", elapsed_ms: 410 },
    ],
    chart_spec: null,
    claims: [],
    message: "Mock mode only knows the example questions. Switch VITE_API_MODE to live to use the backend.",
  };
}
