import { useEffect, useState } from "react";
import ThemeToggle from "./components/ThemeToggle";
import Cell, { CellModel } from "./components/Cell";
import { shutdownSession } from "./lib/api";

function newId() {
    try {
      // works on most modern browsers
      // @ts-ignore
      if (typeof crypto !== "undefined" && crypto.randomUUID) {
        // @ts-ignore
        return crypto.randomUUID();
      }
    } catch {}
    // fallback
    return Math.random().toString(36).slice(2);
  }
  
  function newCell(): CellModel {
    return {
      id: newId(),
      type: "code",
      code: "# Write Python here\nprint('hello from nbclone')",
      outputs: []
    };
  }

export default function App() {
  const [sessionId, setSessionId] = useState<string | undefined>(undefined);
  const [cells, setCells] = useState<CellModel[]>([newCell()]);
  const [title, setTitle] = useState("Untitled");

  // When the first cell runs, the API will create a session and return its id.
  // We capture it by peeking at cell outputs (handled inside Cell) — simpler:
  useEffect(() => {
    // no-op; sessionId is returned per-execution; keeping it simple here
  }, [sessionId]);

  const insertCellBelow = (idx: number) => {
    const next = [...cells];
    next.splice(idx + 1, 0, newCell());
    setCells(next);
  };

  const deleteCell = (idx: number) => {
    const next = [...cells];
    next.splice(idx, 1);
    setCells(next.length ? next : [newCell()]);
  };

  const updateAt = (idx: number, patch: Partial<CellModel>) => {
    const next = [...cells];
    next[idx] = { ...next[idx], ...patch };
    setCells(next);
  };

  // Best-effort: allow clean shutdown
  useEffect(() => {
    return () => {
      if (sessionId) shutdownSession(sessionId).catch(() => {});
    };
  }, [sessionId]);

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-10 backdrop-blur bg-bg-light/70 dark:bg-bg-dark/70 border-b border-gray-200 dark:border-gray-800">
        <div className="max-w-5xl mx-auto flex items-center justify-between p-3">
          <div className="flex items-center gap-3">
            <div className="font-bold text-lg">📓 Notebook</div>
            <input
              className="px-2 py-1 rounded-xl border bg-transparent border-gray-300 dark:border-gray-700"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </div>
          <ThemeToggle />
        </div>
      </header>

      <main className="max-w-5xl mx-auto p-4 space-y-4">
        {cells.map((c, i) => (
          <div key={c.id} className="space-y-2">
            <Cell
              cell={c}
              sessionId={sessionId}
              onUpdate={(patch) => {
                updateAt(i, patch);
                // Heuristic: if an execution returned outputs with a sessionId, capture it:
                const maybeSession = (patch as any).__sessionId;
                if (maybeSession) setSessionId(maybeSession);
              }}
            />
            <div className="flex gap-2">
              <button
                onClick={() => insertCellBelow(i)}
                className="px-3 py-1 rounded-xl border border-gray-300 dark:border-gray-700"
              >
                + Cell
              </button>
              <button
                onClick={() => deleteCell(i)}
                className="px-3 py-1 rounded-xl border border-gray-300 dark:border-gray-700"
              >
                🗑 Delete
              </button>
            </div>
          </div>
        ))}

        <section className="opacity-80 text-sm pt-4">
          <div className="font-semibold">Tips</div>
          <ul className="list-disc pl-5">
            <li>Use <code>SQL</code> cell type to run with <code>ipython-sql</code> (DuckDB in-memory by default).</li>
            <li>Use <code>Spark</code> cell type; a <code>SparkSession</code> will be auto-created.</li>
            <li>To render a mini-app from Python, output JSON with MIME <code>application/vnd.nbclone+json</code>.</li>
          </ul>
        </section>
      </main>
    </div>
  );
}