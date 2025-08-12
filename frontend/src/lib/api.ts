export type CellType = "code" | "sql" | "spark";

export type ExecResponse = {
  executionCount?: number;
  outputs: Array<
    | { type: "stream"; name: "stdout" | "stderr"; text: string }
    | { type: "display_data" | "execute_result"; mime: string; data: any }
    | { type: "error"; ename: string; evalue: string; traceback: string[] }
  >;
  status: "ok" | "error" | "aborted";
  sessionId: string;
};

const API_BASE = import.meta.env.VITE_API_BASE || "http://localhost:4000";

export async function executeCell(params: {
  code: string;
  cellType: CellType;
  sessionId?: string;
  sqlConnection?: string;
}): Promise<ExecResponse> {
  const res = await fetch(`${API_BASE}/execute`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(params),
  });
  if (!res.ok) {
    const e = await res.json().catch(() => ({}));
    throw new Error(e.error || res.statusText);
  }
  return res.json();
}

export async function shutdownSession(sessionId: string) {
  await fetch(`${API_BASE}/shutdown`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ sessionId }),
  });
}