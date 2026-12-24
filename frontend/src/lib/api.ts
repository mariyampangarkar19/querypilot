import type { AskResult, Connection, ConnectionWithSchema } from "./types";
import * as mock from "./mock";

export const API_MODE: "mock" | "live" =
  import.meta.env.VITE_API_MODE === "live" ? "live" : "mock";
const API_URL = (import.meta.env.VITE_API_URL as string | undefined) ?? "http://localhost:8000";

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API_URL}${path}`, {
    ...init,
    headers: { "Content-Type": "application/json", ...init?.headers },
  });
  if (!res.ok) {
    let detail = res.statusText;
    try {
      const body = await res.json();
      detail = typeof body.detail === "string" ? body.detail : JSON.stringify(body.detail);
    } catch {
      /* keep statusText */
    }
    throw new Error(`${res.status}: ${detail}`);
  }
  return (await res.json()) as T;
}

export const api = {
  listConnections(): Promise<Connection[]> {
    return API_MODE === "mock" ? mock.listConnections() : request("/connections");
  },
  getSchema(connectionId: string): Promise<ConnectionWithSchema> {
    return API_MODE === "mock"
      ? mock.getSchema(connectionId)
      : request(`/connections/${encodeURIComponent(connectionId)}/schema`);
  },
  ask(connectionId: string, question: string): Promise<AskResult> {
    return API_MODE === "mock"
      ? mock.ask(question)
      : request("/ask", {
          method: "POST",
          body: JSON.stringify({ connection_id: connectionId, question }),
        });
  },
};
