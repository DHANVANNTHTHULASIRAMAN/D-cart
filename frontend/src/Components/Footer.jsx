import { Link } from 'react-router-dom'
import { Brand } from './Header'

export default function Footer() {
  return (
    <footer className="site-footer">
      <button type="button" className="back-to-top" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
        Back to top
      </button>
      <div className="footer-cols">
        <div>
          <h4>Shop</h4>
          <Link to="/search">All Products</Link>
          <Link to="/search?sort=discount">Today&apos;s Deals</Link>
          <Link to="/search?sort=bestselling">Best Sellers</Link>
        </div>
        <div>
          <h4>Your Account</h4>
          <Link to="/login">Sign In</Link>
          <Link to="/register">Create Account</Link>
          <Link to="/orders">Your Orders</Link>
        </div>
        <div>
          <h4>Help</h4>
          <Link to="/cart">Your Cart</Link>
          <Link to="/checkout">Checkout</Link>
        </div>
      </div>
      <div className="footer-base">
        <Brand />
        <p>&copy; {new Date().getFullYear()} Dcart. All Rights Reserved.</p>
      </div>
    </footer>
  )
}
