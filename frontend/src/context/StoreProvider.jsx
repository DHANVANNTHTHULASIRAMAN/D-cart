import { useCallback, useEffect, useMemo, useState } from 'react'
import { StoreContext } from './storeContext'
import { api } from '../api'

const read = (key, fallback) => {
  try {
    const value = localStorage.getItem(key)
    return value ? JSON.parse(value) : fallback
  } catch {
    return fallback
  }
}
const write = (key, value) => {
  try {
    if (value == null) localStorage.removeItem(key)
    else localStorage.setItem(key, JSON.stringify(value))
  } catch {
    /* storage unavailable (private mode, quota) - the app still works for this session */
  }
}

export default function StoreProvider({ children }) {
  const [cartItems, setCartItems] = useState(() => read('cartItems', []))
  const [auth, setAuth] = useState(() => read('auth', null)) // { token, user }
  const [categories, setCategories] = useState([])
  const token = auth?.token

  useEffect(() => write('cartItems', cartItems), [cartItems])
  useEffect(() => write('auth', auth), [auth])

  useEffect(() => {
    api('/categories').then((d) => setCategories(d.categories)).catch(() => {})
  }, [])

  // Drop a stored session the server no longer accepts (expired / deleted user).
  useEffect(() => {
    if (!token) return
    api('/me', { token }).catch((err) => {
      if (err.status === 401) setAuth(null)
    })
  }, [token])

  const addToCart = useCallback((product, qty = 1) => {
    setCartItems((items) => {
      const existing = items.find((i) => i.product._id === product._id)
      if (existing) {
        return items.map((i) =>
          i === existing ? { product, qty: Math.min(i.qty + qty, product.stock) } : i
        )
      }
      return [...items, { product, qty: Math.min(qty, product.stock) }]
    })
  }, [])

  const updateQty = useCallback((id, qty) => {
    setCartItems((items) =>
      items.map((i) =>
        i.product._id === id ? { ...i, qty: Math.max(1, Math.min(qty, i.product.stock)) } : i
      )
    )
  }, [])

  const removeItem = useCallback((id) => {
    setCartItems((items) => items.filter((i) => i.product._id !== id))
  }, [])

  const clearCart = useCallback(() => setCartItems([]), [])
  const login = useCallback((data) => setAuth({ token: data.token, user: data.user }), [])
  const logout = useCallback(() => setAuth(null), [])

  const value = useMemo(
    () => ({
      cartItems,
      cartCount: cartItems.reduce((sum, i) => sum + i.qty, 0),
      addToCart,
      updateQty,
      removeItem,
      clearCart,
      user: auth?.user || null,
      token,
      login,
      logout,
      categories,
    }),
    [cartItems, addToCart, updateQty, removeItem, clearCart, auth, token, login, logout, categories]
  )

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
}
