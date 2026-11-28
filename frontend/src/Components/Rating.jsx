// Star rating drawn in pure CSS (no icon font): the gold layer is clipped to value/5.
export default function Rating({ value = 0, count, className = '' }) {
  const pct = Math.max(0, Math.min(100, (Number(value) / 5) * 100))
  return (
    <span className={`rating ${className}`} title={`${Number(value).toFixed(1)} out of 5`}>
      <span className="stars" role="img" aria-label={`${Number(value).toFixed(1)} out of 5 stars`}>
        <span className="stars-fill" style={{ width: `${pct}%` }} />
      </span>
      {count != null && <span className="rating-count">{Number(count).toLocaleString()}</span>}
    </span>
  )
}
