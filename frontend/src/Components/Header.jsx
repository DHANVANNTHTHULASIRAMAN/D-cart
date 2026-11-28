import { useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import Search from './Search'
import { CartIcon, CloseIcon, MenuIcon } from './Icons'
import { useStore } from '../context/useStore'

export function Brand() {
  return (
    <Link to="/" className="brand" aria-label="Dcart home">
      <span className="brand-text">D<span>cart</span></span>
      <span className="brand-smile" aria-hidden="true" />
    </Link>
  )
}

export default function Header() {
  const { cartCount, user, logout, categories } = useStore()
  const [open, setOpen] = useState(false)
  const { pathname, search } = useLocation()
  const close = () => setOpen(false)
  const firstName = user?.name?.split(' ')[0]

  return (
    <header className="site-header">
      <div className="header-main">
        <button type="button" className="menu-btn" aria-label="Open menu" onClick={() => setOpen(true)}>
          <MenuIcon />
        </button>
        <Brand />

        {/* Re-mounted when the URL query changes so the box mirrors the active search */}
        <div className="header-search">
          <Search key={pathname === '/search' ? search : 'idle'} />
        </div>

        <nav className="header-actions" aria-label="Account and cart">
          {user ? (
            <div className="header-link">
              <small>Hello, {firstName}</small>
              <button type="button" className="link-btn" onClick={logout}>Sign Out</button>
            </div>
          ) : (
            <Link to="/login" className="header-link">
              <small>Hello, sign in</small>
              <strong>Account</strong>
            </Link>
          )}
          <Link to="/orders" className="header-link header-orders">
            <small>Returns</small>
            <strong>&amp; Orders</strong>
          </Link>
          <Link to="/cart" className="header-cart" aria-label={`Cart, ${cartCount} items`}>
            <CartIcon width={30} height={30} />
            <span className="cart-badge" id="cart_count">{cartCount}</span>
            <strong className="header-cart-label">Cart</strong>
          </Link>
        </nav>
      </div>

      <nav className="subnav" aria-label="Categories">
        <button type="button" className="subnav-all" onClick={() => setOpen(true)}>
          <MenuIcon width={18} height={18} /> All
        </button>
        <NavLink to="/search?sort=discount">Today&apos;s Deals</NavLink>
        <NavLink to="/search?sort=bestselling">Best Sellers</NavLink>
        {categories.map((c) => (
          <NavLink key={c.name} to={`/search?category=${encodeURIComponent(c.name)}`}>{c.name}</NavLink>
        ))}
      </nav>

      {open && (
        <div className="drawer-backdrop" onClick={close}>
          <aside className="drawer" onClick={(e) => e.stopPropagation()} aria-label="Menu">
            <div className="drawer-head">
              <span>{user ? `Hello, ${firstName}` : 'Hello, sign in'}</span>
              <button type="button" className="icon-btn" aria-label="Close menu" onClick={close}>
                <CloseIcon />
              </button>
            </div>
            <h4>Shop by category</h4>
            <Link to="/search" onClick={close}>All Products</Link>
            {categories.map((c) => (
              <Link key={c.name} to={`/search?category=${encodeURIComponent(c.name)}`} onClick={close}>{c.name}</Link>
            ))}
            <h4>Your account</h4>
            <Link to="/search?sort=discount" onClick={close}>Today&apos;s Deals</Link>
            <Link to="/orders" onClick={close}>Your Orders</Link>
            <Link to="/cart" onClick={close}>Cart ({cartCount})</Link>
            {user ? (
              <button type="button" className="drawer-link" onClick={() => { logout(); close() }}>Sign Out</button>
            ) : (
              <>
                <Link to="/login" onClick={close}>Sign In</Link>
                <Link to="/register" onClick={close}>Create Account</Link>
              </>
            )}
          </aside>
        </div>
      )}
    </header>
  )
}
