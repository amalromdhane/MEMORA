/** Loading / empty / error message. Announced politely to assistive tech. */
export function StatePanel({ message = 'Loading…' }: { message?: string }) {
  return (
    <div className="card" role="status" aria-live="polite">
      <p className="muted flush">{message}</p>
    </div>
  );
}
