import { Link } from 'react-router-dom'

export default function NotFound() {
  return (
    <main className="page">
      <div className="empty">
        <h1>Page not found</h1>
        <p>We couldn&apos;t find the page you were looking for.</p>
        <Link to="/" className="btn btn-primary">Go to homepage</Link>
      </div>
    </main>
  )
}
