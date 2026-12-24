import { useEffect, useState } from "react";
import { AnswerCard } from "./components/AnswerCard";
import { Header } from "./components/Header";
import { PipelineTrace } from "./components/PipelineTrace";
import { QuestionBox } from "./components/QuestionBox";
import { RecentList } from "./components/RecentList";
import { SchemaSidebar } from "./components/SchemaSidebar";
import { API_MODE, api } from "./lib/api";
import { clearHistory, loadHistory, pushHistory, type HistoryItem } from "./lib/history";
import { EXAMPLE_QUESTIONS } from "./lib/mock";
import type { AskResult, Connection, Table } from "./lib/types";

export default function App() {
  const [connections, setConnections] = useState<Connection[]>([]);
  const [activeId, setActiveId] = useState("demo");
  const [tables, setTables] = useState<Table[]>([]);
  const [schemaError, setSchemaError] = useState<string | null>(null);
  const [answer, setAnswer] = useState<AskResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [history, setHistory] = useState<HistoryItem[]>(loadHistory);

  useEffect(() => {
    api.listConnections().then(setConnections).catch((e: Error) => setSchemaError(e.message));
  }, []);

  useEffect(() => {
    setSchemaError(null);
    api
      .getSchema(activeId)
      .then((s) => setTables(s.tables))
      .catch((e: Error) => setSchemaError(`Couldn't load schema. ${e.message}`));
  }, [activeId]);

  const ask = async (question: string) => {
    setLoading(true);
    setError(null);
    setAnswer(null);
    try {
      const res = await api.ask(activeId, question);
      setAnswer(res);
      setHistory(pushHistory({ question, status: res.status, at: Date.now() }));
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex h-full flex-col">
      <Header connections={connections} activeId={activeId} onSelect={setActiveId} mode={API_MODE} />
      <div className="flex min-h-0 flex-1">
        <SchemaSidebar tables={tables} highlight={answer?.plan?.tables_used ?? []} error={schemaError} />

        <main className="min-w-0 flex-1 overflow-y-auto">
          <div className="mx-auto max-w-4xl space-y-5 px-5 py-8">
            <div>
              <h1 className="text-2xl font-semibold tracking-tight">Ask your data</h1>
              <p className="mt-1 text-sm text-muted">
                Plain English in, safe read-only SQL out. Every query is checked by a parser before
                it touches the database.
              </p>
            </div>

            <QuestionBox examples={EXAMPLE_QUESTIONS} loading={loading} onAsk={ask} />

            {(loading || answer) && <PipelineTrace trace={answer?.trace ?? []} loading={loading} />}

            {error && (
              <div className="rounded-xl border border-unsupported/40 bg-unsupported-soft p-4 text-sm">
                <strong className="font-semibold">Request failed.</strong> {error}
                {API_MODE === "live" && (
                  <span className="block text-muted">Is the backend running on port 8000?</span>
                )}
              </div>
            )}

            {answer && <AnswerCard key={answer.question} answer={answer} />}

            {!answer && !loading && (
              <RecentList
                items={history}
                onPick={ask}
                onClear={() => {
                  clearHistory();
                  setHistory([]);
                }}
              />
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
