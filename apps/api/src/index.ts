import express from "express";
import { healthSchema, type Health } from "@kiddo/shared";

const port = Number(process.env.PORT ?? 3001);
const aiUrl = process.env.AI_URL ?? "http://127.0.0.1:8000";

async function checkAi(): Promise<"up" | "down"> {
  try {
    const res = await fetch(`${aiUrl}/health`, { signal: AbortSignal.timeout(5000) });
    healthSchema.parse(await res.json());
    return res.ok ? "up" : "down";
  } catch {
    return "down";
  }
}

const app = express();
app.disable("x-powered-by");

app.get("/health", async (_req, res) => {
  const ai = await checkAi();
  const body: Health = { status: ai === "up" ? "ok" : "degraded", service: "api", dependencies: { ai } };
  res.json(body);
});

app.listen(port, "127.0.0.1", (error) => {
  if (error) throw error;
  console.log(`api listening on http://127.0.0.1:${port}`);
});
