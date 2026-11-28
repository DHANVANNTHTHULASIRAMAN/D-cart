import { Link } from 'react-router-dom'
import { ErrorMessage, Loader } from '../Components/Loader'
import { useApi } from '../hooks/useApi'
import { money } from '../utils'

export default function Orders() {
  const { data, error, loading, reload } = useApi('/orders/me', { auth: true })

  return (
    <main className="page orders-page">
      <h1>Your Orders</h1>
      {loading && <Loader />}
      {error && <ErrorMessage error={error} onRetry={reload} />}
      {data && data.orders.length === 0 && (
        <div className="empty"><h2>No orders yet</h2><p>When you place an order it will appear here.</p><Link to="/search" className="btn btn-primary">Start shopping</Link></div>
      )}
      {data && data.orders.map((o) => (
        <article className="order-card" key={o._id}>
          <header>
            <div><small>ORDER PLACED</small><p>{new Date(o.createdAt).toLocaleDateString()}</p></div>
            <div><small>TOTAL</small><p>{money(o.totalPrice)}</p></div>
            <div><small>STATUS</small><p className="capitalize">{o.status}</p></div>
            <div className="order-id"><small>ORDER #</small><p className="mono">{o._id.slice(-8).toUpperCase()}</p></div>
          </header>
          <div className="order-body">
            {o.orderItems.map((i) => (
              <Link key={i.product} to={`/product/${i.product}`} className="order-line">
                <img src={i.image} alt="" /><span>{i.name} <span className="muted">&times; {i.qty}</span></span>
              </Link>
            ))}
            <Link to={`/order-confirmation/${o._id}`} className="btn btn-secondary btn-sm">View order details</Link>
          </div>
        </article>
      ))}
    </main>
  )
}
