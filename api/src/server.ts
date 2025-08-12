import express, { Request, Response } from "express";
import cors from "cors";
import { execute, shutdown, ExecRequest } from "./jupyter";

const app = express();
app.use(cors());
app.use(express.json({ limit: "2mb" }));

app.get("/health", (_req: Request, res: Response) => res.json({ ok: true }));

app.post("/execute", async (req: Request, res: Response) => {
  try {
    const body = req.body as ExecRequest;
    if (!body || typeof body.code !== "string" || !body.cellType) {
      return res.status(400).json({ error: "code and cellType required" });
    }
    const out = await execute(body);
    res.json(out);
  } catch (err: any) {
    res.status(500).json({ error: err?.message || "execution error" });
  }
});

app.post("/shutdown", async (req: Request, res: Response) => {
  const { sessionId } = req.body as { sessionId?: string };
  if (sessionId) await shutdown(sessionId);
  res.json({ ok: true });
});

const port = process.env.PORT ? Number(process.env.PORT) : 4000;
app.listen(port, () => {
  console.log(`API listening on :${port}`);
});