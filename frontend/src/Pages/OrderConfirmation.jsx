import { Link, useParams } from 'react-router-dom'
import { CheckIcon } from '../Components/Icons'
import { ErrorMessage, Loader } from '../Components/Loader'
import { useApi } from '../hooks/useApi'
import { money } from '../utils'

export default function OrderConfirmation() {
  const { id } = useParams()
  const { data, error, loading, reload } = useApi(`/order/${id}`, { auth: true })

  if (loading) return <main className="page"><Loader label="Loading your order..." /></main>
  if (error) return <main className="page"><ErrorMessage error={error} onRetry={reload} /></main>
  const { order } = data
  const s = order.shippingInfo

  return (
    <main className="page confirm-page">
      <div className="confirm-head">
        <span className="confirm-check"><CheckIcon width={28} height={28} /></span>
        <div>
          <h1>Order placed, thank you!</h1>
          <p className="muted">Order <span className="mono">#{order._id.slice(-8).toUpperCase()}</span> &middot; {new Date(order.createdAt).toLocaleDateString()}</p>
        </div>
      </div>

      <div className="confirm-grid">
        <section className="panel">
          <h2>Items</h2>
          {order.orderItems.map((i) => (
            <div className="review-item" key={i.product}>
              <img src={i.image} alt="" />
              <div><strong>{i.name}</strong><p className="muted">Qty: {i.qty} &times; {money(i.price)}</p></div>
              <strong>{money(i.price * i.qty)}</strong>
            </div>
          ))}
        </section>
        <section className="panel">
          <h2>Shipping to</h2>
          <p>{s.fullName}<br />{s.address}<br />{s.city} {s.postalCode}<br />{s.country}<br />{s.phone}</p>
          <h2>Payment</h2>
          <p>{order.paymentMethod}</p>
          <dl className="summary-dl">
            <div><dt>Items</dt><dd>{money(order.itemsPrice)}</dd></div>
            <div><dt>Shipping</dt><dd>{order.shippingPrice ? money(order.shippingPrice) : 'FREE'}</dd></div>
            <div><dt>Tax</dt><dd>{money(order.taxPrice)}</dd></div>
            <div className="total"><dt>Total</dt><dd>{money(order.totalPrice)}</dd></div>
          </dl>
        </section>
      </div>
      <div className="confirm-actions">
        <Link to="/orders" className="btn btn-secondary">View your orders</Link>
        <Link to="/" className="btn btn-primary">Continue shopping</Link>
      </div>
    </main>
  )
}
