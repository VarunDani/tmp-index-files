import { useState } from "react";
import { CellType, executeCell, ExecResponse } from "../lib/api";
import OutputRenderer from "./OutputRenderer";

export type CellModel = {
  id: string;
  type: CellType;
  code: string;
  outputs?: ExecResponse["outputs"];
};

export default function Cell({
  cell,
  sessionId,
  onUpdate,
}: {
  cell: CellModel;
  sessionId?: string;
  onUpdate: (patch: Partial<CellModel>) => void;
}) {
  const [running, setRunning] = useState(false);
  const [sqlConn, setSqlConn] = useState("duckdb:///:memory:");

  const run = async () => {
    setRunning(true);
    try {
      const res = await executeCell({
        code: cell.code,
        cellType: cell.type,
        sessionId,
        sqlConnection: cell.type === "sql" ? sqlConn : undefined
      });
      onUpdate({ outputs: res.outputs });
    } catch (e: any) {
      onUpdate({
        outputs: [
          { type: "stream", name: "stderr", text: e.message || "execution error" }
        ],
      });
    } finally {
      setRunning(false);
    }
  };

  return (
    <div className="rounded-2xl bg-card-light dark:bg-card-dark shadow-soft p-3">
      <div className="flex items-center gap-2 justify-between">
        <div className="flex items-center gap-2">
          <select
            className="rounded-xl border border-gray-300 dark:border-gray-700 bg-transparent px-2 py-1"
            value={cell.type}
            onChange={(e) => onUpdate({ type: e.target.value as CellType })}
          >
            <option value="code">Code (Python)</option>
            <option value="sql">SQL</option>
            <option value="spark">Spark (PySpark)</option>
          </select>

          {cell.type === "sql" && (
            <input
              value={sqlConn}
              onChange={(e) => setSqlConn(e.target.value)}
              placeholder="sqlalchemy conn (e.g., duckdb:///:memory:)"
              className="text-xs rounded-xl border border-gray-300 dark:border-gray-700 px-2 py-1 bg-transparent w-80"
            />
          )}
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={run}
            disabled={running}
            className="px-3 py-1 rounded-xl bg-black text-white dark:bg-white dark:text-black disabled:opacity-40"
          >
            {running ? "Running…" : "Run ▶"}
          </button>
        </div>
      </div>

      <textarea
        value={cell.code}
        onChange={(e) => onUpdate({ code: e.target.value })}
        className="mt-3 w-full min-h-[120px] rounded-xl border border-gray-200 dark:border-gray-700 bg-transparent p-3 font-mono text-sm"
        spellCheck={false}
      />

      <OutputRenderer outputs={cell.outputs || []} />
    </div>
  );
}