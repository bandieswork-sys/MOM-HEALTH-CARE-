"use client";
export default function Error({ error, reset }: { error: Error; reset: () => void }) {
  return (
    <div className="card">
      <h2>Could not load care records</h2>
      <p className="muted">{error.message}</p>
      <p className="muted">Check the Notion token, that the integration is connected to 99 — DATABASES, and the database IDs.</p>
      <button onClick={reset} className="btn mt-3">Try again</button>
    </div>
  );
}
