import { healthSchema } from "@kiddo/shared";
import { useCallback, useEffect, useState } from "react";

type State = "checking" | "ready" | "unavailable";

const messages: Record<State, string> = {
  checking: "Getting ready…",
  ready: "Ready to play!",
  unavailable: "We can't connect right now.",
};

export function App() {
  const [state, setState] = useState<State>("checking");

  const check = useCallback(async () => {
    setState("checking");
    try {
      const res = await fetch("/api/health");
      const health = healthSchema.parse(await res.json());
      setState(health.status === "ok" ? "ready" : "unavailable");
    } catch {
      setState("unavailable");
    }
  }, []);

  useEffect(() => {
    void check();
  }, [check]);

  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col items-center justify-center gap-8 p-6 text-center">
      <img src="/icon.svg" alt="" className="size-32" />
      <h1 className="text-4xl font-bold text-blue-900">We don't have a title 💔</h1>
      <p role="status" className="text-2xl">
        {messages[state]}
      </p>
      {state === "unavailable" && (
        <button
          type="button"
          onClick={check}
          className="min-h-16 w-full rounded-2xl bg-blue-900 px-6 text-2xl font-bold text-white focus-visible:outline-4 focus-visible:outline-offset-4 focus-visible:outline-amber-500"
        >
          Try again
        </button>
      )}
    </main>
  );
}
