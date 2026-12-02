// Hits every health endpoint. Run while `pnpm dev` is up.
const targets = {
  web: process.env.WEB_URL ?? "http://localhost:5173",
  api: process.env.API_URL ?? "http://127.0.0.1:3001",
  ai: process.env.AI_URL ?? "http://127.0.0.1:8008",
  "web -> api -> ai": `${process.env.WEB_URL ?? "http://localhost:5173"}/api`,
};

let failed = false;
for (const [name, base] of Object.entries(targets)) {
  try {
    const res = await fetch(`${base}/health`, { signal: AbortSignal.timeout(10_000) });
    const body = await res.json();
    if (!res.ok || body.status !== "ok") throw new Error(`HTTP ${res.status} ${JSON.stringify(body)}`);
    console.log(`PASS ${name} ${JSON.stringify(body.dependencies)}`);
  } catch (error) {
    failed = true;
    console.error(`FAIL ${name}: ${error.message}`);
  }
}
process.exitCode = failed ? 1 : 0;
