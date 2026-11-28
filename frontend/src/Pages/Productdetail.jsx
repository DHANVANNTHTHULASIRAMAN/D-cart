import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { toast } from 'react-toastify'
import Rating from '../Components/Rating'
import { ErrorMessage, Loader } from '../Components/Loader'
import { TruckIcon, LockIcon, ReturnIcon } from '../Components/Icons'
import { useApi } from '../hooks/useApi'
import { useStore } from '../context/useStore'
import { imageOf, listPrice, money } from '../utils'

function ProductView({ product }) {
  const { addToCart } = useStore()
  const navigate = useNavigate()
  const [qty, setQty] = useState(1)
  const [active, setActive] = useState(0)
  const out = product.stock <= 0
  const specs = Object.entries(product.specifications || {})

  const incqty = () => setQty((q) => Math.min(q + 1, product.stock))
  const decqty = () => setQty((q) => Math.max(q - 1, 1))

  function addtocart() {
    addToCart(product, qty)
    toast.success(`${qty > 1 ? `${qty} items` : 'Item'} added to cart`)
  }
  function buyNow() {
    addToCart(product, qty)
    navigate('/checkout')
  }

  return (
    <main className="page product-page">
      <nav className="breadcrumb" aria-label="Breadcrumb">
        <Link to="/search">All Products</Link>
        {product.category && <> <span>/</span> <Link to={`/search?category=${encodeURIComponent(product.category)}`}>{product.category}</Link></>}
      </nav>

      <div className="product-layout">
        <section className="product-gallery">
          {product.images?.length > 1 && (
            <div className="thumbs">
              {product.images.map((_, i) => (
                <button key={i} type="button" className={i === active ? 'active' : ''} onClick={() => setActive(i)} aria-label={`Image ${i + 1}`}>
                  <img src={imageOf(product, i)} alt="" />
                </button>
              ))}
            </div>
          )}
          <div className="main-image">
            <img src={imageOf(product, active)} alt={product.name} />
          </div>
        </section>

        <section className="product-info">
          <h1>{product.name}</h1>
          <p className="muted">Sold by <strong>{product.seller || 'Dcart'}</strong></p>
          <a href="#reviews" className="rating-link">
            <strong>{Number(product.ratings).toFixed(1)}</strong>
            <Rating value={product.ratings} count={product.numOfReviews} />
          </a>
          <hr />
          <div className="price-block">
            {product.discount > 0 && <span className="discount-pct">-{product.discount}%</span>}
            <span className="price price-lg">{money(product.price)}</span>
          </div>
          {product.discount > 0 && (
            <p className="muted">List Price: <s>{money(listPrice(product))}</s> &middot; You save {money(listPrice(product) - product.price)}</p>
          )}
          <hr />
          <h2>About this item</h2>
          <p>{product.description}</p>

          {specs.length > 0 && (
            <>
              <h2>Product information</h2>
              <table className="spec-table">
                <tbody>
                  {specs.map(([k, v]) => <tr key={k}><th scope="row">{k}</th><td>{v}</td></tr>)}
                  {product.category && <tr><th scope="row">Category</th><td>{product.category}</td></tr>}
                  <tr><th scope="row">Product ID</th><td className="mono">{product._id}</td></tr>
                </tbody>
              </table>
            </>
          )}

          <h2 id="reviews">Customer reviews</h2>
          <div className="review-summary">
            <div className="review-score">{Number(product.ratings).toFixed(1)}<small> out of 5</small></div>
            <div>
              <Rating value={product.ratings} />
              <p className="muted">{Number(product.numOfReviews).toLocaleString()} global ratings</p>
            </div>
          </div>
        </section>

        <aside className="buy-box">
          <div className="price price-lg">{money(product.price)}</div>
          <p className="delivery"><TruckIcon width={18} height={18} /> <span><strong>FREE delivery</strong> on orders over ₹500</span></p>
          {out ? (
            <p className="stock stock-out stock-lg">Currently unavailable</p>
          ) : (
            <p className={`stock stock-lg ${product.stock <= 5 ? 'stock-low' : 'stock-ok'}`} id="stock_status">
              {product.stock <= 5 ? `Only ${product.stock} left in stock - order soon.` : 'In Stock'}
            </p>
          )}

          <div className="qty-row">
            <span>Quantity:</span>
            <div className="qty">
              <button type="button" onClick={decqty} disabled={out || qty <= 1} aria-label="Decrease quantity">-</button>
              <input type="number" value={qty} readOnly aria-label="Quantity" />
              <button type="button" onClick={incqty} disabled={out || qty >= product.stock} aria-label="Increase quantity">+</button>
            </div>
          </div>

          <button type="button" className="btn btn-primary btn-block" onClick={addtocart} disabled={out} id="cart_btn">Add to Cart</button>
          <button type="button" className="btn btn-accent btn-block" onClick={buyNow} disabled={out}>Buy Now</button>

          <ul className="assurances">
            <li><LockIcon width={16} height={16} /> Secure transaction</li>
            <li><ReturnIcon width={16} height={16} /> Eligible for easy returns</li>
          </ul>
        </aside>
      </div>
    </main>
  )
}

export default function Productdetail() {
  const { id } = useParams()
  const { data, error, loading, reload } = useApi(`/product/${id}`)

  if (loading) return <main className="page"><Loader label="Loading product..." /></main>
  if (error) {
    return (
      <main className="page">
        {error.status === 404 ? (
          <div className="empty"><h2>Product not found</h2><p>It may have been removed.</p><Link to="/search" className="btn btn-primary">Browse products</Link></div>
        ) : <ErrorMessage error={error} onRetry={reload} />}
      </main>
    )
  }
  // key: switching to another product resets quantity and selected image
  return <ProductView key={data.product._id} product={data.product} />
}
