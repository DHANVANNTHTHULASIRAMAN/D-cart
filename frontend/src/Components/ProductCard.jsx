import { Link } from 'react-router-dom'
import { toast } from 'react-toastify'
import Rating from './Rating'
import { useStore } from '../context/useStore'
import { imageOf, listPrice, money } from '../utils'

export default function ProductCard({ product }) {
  const { addToCart } = useStore()
  const out = product.stock <= 0
  const url = `/product/${product._id}`

  function quickAdd() {
    addToCart(product, 1)
    toast.success('Added to cart')
  }

  return (
    <article className="product-card">
      {product.discount > 0 && <span className="badge-deal">-{product.discount}%</span>}
      <Link to={url} className="product-card-img">
        <img src={imageOf(product)} alt={product.name} loading="lazy" />
      </Link>
      <div className="product-card-body">
        <h3 className="product-card-title">
          <Link to={url}>{product.name}</Link>
        </h3>
        <Rating value={product.ratings} count={product.numOfReviews} />
        <div className="price-row">
          <span className="price">{money(product.price)}</span>
          {product.discount > 0 && <span className="price-old">{money(listPrice(product))}</span>}
        </div>
        {out ? (
          <p className="stock stock-out">Currently unavailable</p>
        ) : product.stock <= 5 ? (
          <p className="stock stock-low">Only {product.stock} left in stock</p>
        ) : (
          <p className="stock stock-ok">In stock</p>
        )}
        <button type="button" className="btn btn-primary btn-block" onClick={quickAdd} disabled={out}>
          Add to Cart
        </button>
      </div>
    </article>
  )
}
