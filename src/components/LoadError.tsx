export default function LoadError({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div className="card empty-state" role="alert">
      <p>{message}</p>
      <button type="button" className="btn btn-ghost btn-small" onClick={onRetry}>
        Try again
      </button>
    </div>
  );
}
