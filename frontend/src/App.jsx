import './App.css'
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom'
import { useEffect } from 'react'
import { ToastContainer } from 'react-toastify'
import 'react-toastify/dist/ReactToastify.css'
import StoreProvider from './context/StoreProvider'
import Header from './Components/Header'
import Footer from './Components/Footer'
import ProtectedRoute from './Components/ProtectedRoute'
import Home from './Pages/Home'
import Products from './Pages/Products'
import Productdetail from './Pages/Productdetail'
import Cart from './Pages/Cart'
import Login from './Pages/Login'
import Register from './Pages/Register'
import Checkout from './Pages/Checkout'
import OrderConfirmation from './Pages/OrderConfirmation'
import Orders from './Pages/Orders'
import NotFound from './Pages/NotFound'

// Scrolls to the top of the page whenever the route changes.
function ScrollToTop() {
  const { pathname } = useLocation()

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])

  return null
}

// Login/register are full-screen pages without the store header/footer.
function Layout() {
  const { pathname } = useLocation()
  const bare = pathname === '/login' || pathname === '/register'
  return (
    <div className="app">
      {!bare && <Header />}
      <div className="app-content">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/search" element={<Products />} />
          <Route path="/product/:id" element={<Productdetail />} />
          <Route path="/cart" element={<Cart />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/checkout" element={<ProtectedRoute><Checkout /></ProtectedRoute>} />
          <Route path="/order-confirmation/:id" element={<ProtectedRoute><OrderConfirmation /></ProtectedRoute>} />
          <Route path="/orders" element={<ProtectedRoute><Orders /></ProtectedRoute>} />
          <Route path="/home" element={<Navigate to="/" replace />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </div>
      {!bare && <Footer />}
    </div>
  )
}

export default function App() {
  return (
    <StoreProvider>
      <Router>
        <ScrollToTop />
        <ToastContainer theme="dark" position="top-center" autoClose={2500} />
        <Layout />
      </Router>
    </StoreProvider>
  )
}