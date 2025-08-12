import WebSocket from "ws";
import {
  ServerConnection,
  KernelManager,
  SessionManager,
} from "@jupyterlab/services";

export type CellType = "code" | "sql" | "spark";
export type ExecRequest = {
  code: string;
  cellType: CellType;
  sessionId?: string;
  sqlConnection?: string;
};
export type ExecOutput = {
  executionCount?: number;
  outputs: Array<
    | { type: "stream"; name: "stdout" | "stderr"; text: string }
    | { type: "display_data" | "execute_result"; mime: string; data: any }
    | { type: "error"; ename: string; evalue: string; traceback: string[] }
  >;
  status: "ok" | "error" | "aborted";
  sessionId: string;
};

const JUPYTER_URL = process.env.JUPYTER_URL!;
const JUPYTER_TOKEN = process.env.JUPYTER_TOKEN!;

const settings = ServerConnection.makeSettings({
  baseUrl: JUPYTER_URL.replace(/\/$/, ""),
  token: JUPYTER_TOKEN,
  init: { cache: "no-store" },
  websocketFactory: (url: string, protocols?: string | string[]) =>
    new WebSocket(url, protocols),
});

const kernelManager = new KernelManager({ serverSettings: settings });
const sessionManager = new SessionManager({
  serverSettings: settings,
  kernelManager,
});

async function ensureSession(sessionId?: string) {
  try {
    if (sessionId) {
      await sessionManager.refreshRunning();
      const existing = sessionManager.running().find((s: any) => s.id === sessionId);
      if (existing) return sessionManager.connectTo({ model: existing });
    }
  } catch {
    // ignore and create new session
  }
  return sessionManager.startNew({
    type: "console",
    name: `nbclone-${Date.now()}`,
    path: `nbclone-${Date.now()}`,
    kernel: { name: "python3" }
  });
}

function wrapCode(req: ExecRequest): string {
  const { cellType, code, sqlConnection } = req;
  if (cellType === "sql") {
    const conn = sqlConnection || "duckdb:///:memory:";
    return `# %% SQL cell
%load_ext sql
%sql ${conn}
%%sql
${code}`;
  }
  if (cellType === "spark") {
    return `# %% Spark cell
from pyspark.sql import SparkSession
spark = SparkSession.builder.appName("nbclone").getOrCreate()
${code}`;
  }
  return code;
}

export async function execute(request: ExecRequest): Promise<ExecOutput> {
  const session = await ensureSession(request.sessionId);
  const kernel = session.kernel!;
  const code = wrapCode(request);

  const outputs: ExecOutput["outputs"] = [];
  let executionCount: number | undefined;

  const future = kernel.requestExecute(
    { code, store_history: true, stop_on_error: true },
    false
  );

  future.onIOPub = (msg: any) => {
    const type = msg.header.msg_type;
    if (type === "execute_input") {
      executionCount = (msg as any).content.execution_count;
    } else if (type === "stream") {
      outputs.push({
        type: "stream",
        name: (msg as any).content.name,
        text: (msg as any).content.text,
      });
    } else if (type === "display_data" || type === "execute_result") {
      const data = (msg as any).content.data || {};
      const mime =
        data["application/vnd.nbclone+json"] ? "application/vnd.nbclone+json" :
        data["application/json"] ? "application/json" :
        data["text/html"] ? "text/html" :
        data["image/png"] ? "image/png" :
        data["text/plain"] ? "text/plain" :
        Object.keys(data)[0];
      outputs.push({
        type,
        mime,
        data: (mime ? data[mime] : data),
      } as any);
    } else if (type === "error") {
      outputs.push({
        type: "error",
        ename: (msg as any).content.ename,
        evalue: (msg as any).content.evalue,
        traceback: (msg as any).content.traceback,
      });
    }
  };

  const reply = await future.done;
  const status = (reply && (reply as any).content?.status) || "ok";
  return { executionCount, outputs, status, sessionId: session.id };
}

export async function shutdown(sessionId: string) {
  try {
    await sessionManager.shutdown(sessionId);
  } catch {
    // ignore
  }
}