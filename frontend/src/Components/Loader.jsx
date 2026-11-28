export function Loader({ label = 'Loading...' }) {
  return (
    <div className="loader" role="status">
      <span className="spinner" />
      <span>{label}</span>
    </div>
  )
}

export function ErrorMessage({ error, onRetry }) {
  return (
    <div className="notice notice-error" role="alert">
      <strong>{error?.message || 'Something went wrong.'}</strong>
      {onRetry && (
        <button type="button" className="btn btn-secondary btn-sm" onClick={onRetry}>
          Try again
        </button>
      )}
    </div>
  )
}
