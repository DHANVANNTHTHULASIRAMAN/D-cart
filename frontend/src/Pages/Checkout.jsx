import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { toast } from 'react-toastify'
import { api } from '../api'
import { useStore } from '../context/useStore'
import { calcTotals, imageOf, money } from '../utils'

const FIELDS = [
  ['fullName', 'Full name', 'name'],
  ['phone', 'Phone number', 'tel'],
  ['address', 'Street address', 'street-address'],
  ['city', 'City', 'address-level2'],
  ['postalCode', 'Postal code', 'postal-code'],
  ['country', 'Country', 'country-name'],
]
const PAYMENTS = ['Cash on Delivery', 'Card on Delivery']

export default function Checkout() {
  const { cartItems, user, token, clearCart } = useStore()
  const navigate = useNavigate()
  const [shipping, setShipping] = useState({ fullName: user?.name || '', phone: '', address: '', city: '', postalCode: '', country: '' })
  const [payment, setPayment] = useState(PAYMENTS[0])
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [placed, setPlaced] = useState(false)
  const totals = calcTotals(cartItems)

  // `placed` stops this redirect from racing with the navigation to the confirmation page.
  if (cartItems.length === 0 && !placed) return <Navigate to="/cart" replace />

  async function placeOrder(e) {
    e.preventDefault()
    setError('')
    setBusy(true)
    try {
      const { order } = await api('/order', {
        method: 'POST',
        token,
        body: { cartItems: cartItems.map(({ product, qty }) => ({ product: { _id: product._id }, qty })), shippingInfo: shipping, paymentMethod: payment },
      })
      setPlaced(true)
      clearCart()
      toast.success('Order placed successfully')
      navigate(`/order-confirmation/${order._id}`, { replace: true })
    } catch (err) {
      setError(err.message)
      setBusy(false)
    }
  }

  return (
    <main className="page checkout-page">
      <form className="checkout-main" onSubmit={placeOrder}>
        <h1>Checkout</h1>
        {error && <div className="notice notice-error" role="alert">{error}</div>}

        <section className="panel">
          <h2>1. Shipping address</h2>
          <div className="form-grid">
            {FIELDS.map(([key, label, auto]) => (
              <label key={key} className={key === 'address' ? 'wide' : ''}>{label}
                <input value={shipping[key]} autoComplete={auto} required onChange={(e) => setShipping((s) => ({ ...s, [key]: e.target.value }))} />
              </label>
            ))}
          </div>
        </section>

        <section className="panel">
          <h2>2. Payment method</h2>
          {PAYMENTS.map((p) => (
            <label key={p} className="radio">
              <input type="radio" name="payment" checked={payment === p} onChange={() => setPayment(p)} /> {p}
            </label>
          ))}
        </section>

        <section className="panel">
          <h2>3. Review items</h2>
          {cartItems.map(({ product, qty }) => (
            <div className="review-item" key={product._id}>
              <img src={imageOf(product)} alt="" />
              <div><strong>{product.name}</strong><p className="muted">Qty: {qty}</p></div>
              <strong>{money(product.price * qty)}</strong>
            </div>
          ))}
          <Link to="/cart" className="link-btn">Edit cart</Link>
        </section>

        <button type="submit" className="btn btn-primary btn-lg checkout-submit" disabled={busy}>
          {busy ? 'Placing order...' : 'Place your order'}
        </button>
      </form>

      <aside className="summary">
        <h2>Order Summary</h2>
        <dl>
          <div><dt>Items</dt><dd>{money(totals.itemsPrice)}</dd></div>
          <div><dt>Shipping</dt><dd>{totals.shippingPrice ? money(totals.shippingPrice) : 'FREE'}</dd></div>
          <div><dt>Estimated tax</dt><dd>{money(totals.taxPrice)}</dd></div>
          <div className="total"><dt>Order total</dt><dd>{money(totals.totalPrice)}</dd></div>
        </dl>
      </aside>
    </main>
  )
}
