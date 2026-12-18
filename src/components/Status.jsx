export function Loading({ text = "Loading…" }) {
  return <p className="status-note">{text}</p>;
}
export function ErrorNote({ error, onRetry }) {
  return (
    <p className="login-msg" role="alert">
      {error} {onRetry && <button className="linkish" onClick={onRetry}>Try again</button>}
    </p>
  );
}
