import { Link, useNavigate } from 'react-router-dom'
import { CheckIcon, TrashIcon } from '../Components/Icons'
import { useStore } from '../context/useStore'
import { FREE_SHIPPING_OVER, calcTotals, imageOf, money } from '../utils'

export default function Cart() {
  const { cartItems, updateQty, removeItem, user, cartCount } = useStore()
  const navigate = useNavigate()
  const totals = calcTotals(cartItems)
  const remaining = FREE_SHIPPING_OVER - totals.itemsPrice

  function checkout() {
    navigate(user ? '/checkout' : '/login?redirect=/checkout')
  }

  if (cartItems.length === 0) {
    return (
      <main className="page">
        <div className="empty">
          <h1>Your Dcart is empty</h1>
          <p>Add items you love and they will show up here.</p>
          <Link to="/search" className="btn btn-primary">Continue shopping</Link>
        </div>
      </main>
    )
  }

  return (
    <main className="page cart-page">
      <section className="cart-list">
        <h1>Shopping Cart</h1>
        <p className="muted cart-head-price">Price</p>
        {cartItems.map(({ product, qty }) => (
          <article className="cart-item" key={product._id}>
            <Link to={`/product/${product._id}`} className="cart-img"><img src={imageOf(product)} alt={product.name} /></Link>
            <div className="cart-details">
              <h2><Link to={`/product/${product._id}`}>{product.name}</Link></h2>
              <p className="stock stock-ok">In Stock</p>
              <p className="muted">Sold by {product.seller || 'Dcart'}</p>
              <div className="cart-actions">
                <div className="qty">
                  <button type="button" onClick={() => updateQty(product._id, qty - 1)} disabled={qty <= 1} aria-label="Decrease quantity">-</button>
                  <input type="number" value={qty} readOnly aria-label={`Quantity of ${product.name}`} />
                  <button type="button" onClick={() => updateQty(product._id, qty + 1)} disabled={qty >= product.stock} aria-label="Increase quantity">+</button>
                </div>
                <button type="button" className="link-btn danger" onClick={() => removeItem(product._id)}>
                  <TrashIcon width={16} height={16} /> Remove
                </button>
              </div>
              {qty >= product.stock && <p className="muted small">Maximum available quantity reached</p>}
            </div>
            <div className="cart-price">
              <strong>{money(product.price * qty)}</strong>
              {qty > 1 && <span className="muted small">{money(product.price)} each</span>}
            </div>
          </article>
        ))}
        <p className="cart-subtotal">Subtotal ({cartCount} {cartCount === 1 ? 'item' : 'items'}): <strong>{money(totals.itemsPrice)}</strong></p>
      </section>

      <aside className="summary" id="order_summary">
        {remaining > 0 ? (
          <p className="ship-note">Add <strong>{money(remaining)}</strong> more to get <strong>FREE shipping</strong>.</p>
        ) : (
          <p className="ship-note ok"><CheckIcon width={18} height={18} /> Your order qualifies for <strong>FREE shipping</strong>.</p>
        )}
        <h2>Order Summary</h2>
        <dl>
          <div><dt>Items ({cartCount})</dt><dd>{money(totals.itemsPrice)}</dd></div>
          <div><dt>Shipping</dt><dd>{totals.shippingPrice ? money(totals.shippingPrice) : 'FREE'}</dd></div>
          <div><dt>Estimated tax</dt><dd>{money(totals.taxPrice)}</dd></div>
          <div className="total"><dt>Order total</dt><dd>{money(totals.totalPrice)}</dd></div>
        </dl>
        <button type="button" className="btn btn-primary btn-block" id="checkout_btn" onClick={checkout}>Proceed to Checkout</button>
        <Link to="/search" className="btn btn-secondary btn-block">Continue shopping</Link>
      </aside>
    </main>
  )
}
