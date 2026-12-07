import { useEffect, useState } from "react";
import { getHealth, type HealthReport } from "../api/client.ts";

type LoadState =
  | { kind: "loading" }
  | { kind: "ready"; report: HealthReport }
  | { kind: "error"; message: string };

export function StatusPage() {
  const [state, setState] = useState<LoadState>({ kind: "loading" });

  useEffect(() => {
    let cancelled = false;

    getHealth()
      .then((report) => {
        if (!cancelled) {
          setState({ kind: "ready", report });
        }
      })
      .catch((error: unknown) => {
        if (!cancelled) {
          const message = error instanceof Error ? error.message : "Unable to reach the API.";
          setState({ kind: "error", message });
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  function checkAgain() {
    setState({ kind: "loading" });
    getHealth()
      .then((report) => {
        setState({ kind: "ready", report });
      })
      .catch((error: unknown) => {
        const message = error instanceof Error ? error.message : "Unable to reach the API.";
        setState({ kind: "error", message });
      });
  }

  const databaseUp = state.kind === "ready" && state.report.database === "up";
  const apiUp = state.kind === "ready";
  const apiLabel = state.kind === "loading" ? "Checking" : apiUp ? "Reachable" : "Unreachable";
  const databaseLabel = state.kind === "loading" ? "Checking" : databaseUp ? "Connected" : "Not connected";
  const apiClass = state.kind === "loading" ? "state-pending" : apiUp ? "state-up" : "state-down";
  const databaseClass = state.kind === "loading" ? "state-pending" : databaseUp ? "state-up" : "state-down";

  return (
    <section className="panel">
      <div className="panel-heading">
        <div>
          <h1>System status</h1>
          <p>Live check of the API and PostgreSQL connection.</p>
        </div>
        <button type="button" onClick={checkAgain} disabled={state.kind === "loading"}>
          {state.kind === "loading" ? "Checking…" : "Check again"}
        </button>
      </div>

      <div className="status-grid">
        <article>
          <h2>API</h2>
          <p className={apiClass}>{apiLabel}</p>
        </article>
        <article>
          <h2>Database</h2>
          <p className={databaseClass}>{databaseLabel}</p>
        </article>
      </div>

      {state.kind === "error" ? <p className="message">{state.message}</p> : null}
      {state.kind === "ready" && state.report.status === "degraded" ? (
        <p className="message">The API is up, but PostgreSQL did not answer the health check.</p>
      ) : null}
    </section>
  );
}
