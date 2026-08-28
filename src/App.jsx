import { Routes, Route } from 'react-router-dom'
import Navbar from './components/layout/Navbar'
import Footer from './components/layout/Footer'
import ProtectedRoute from './components/layout/ProtectedRoute'

import Home from './pages/customer/Home'
import ProductListing from './pages/customer/ProductListing'
import ProductDetail from './pages/customer/ProductDetail'
import Cart from './pages/customer/Cart'
import Wishlist from './pages/customer/Wishlist'
import Checkout from './pages/customer/Checkout'
import Orders from './pages/customer/Orders'

import Login from './pages/auth/Login'
import Register from './pages/auth/Register'

import AdminDashboard from './pages/admin/AdminDashboard'

export default function App() {
  return (
    <div className="flex min-h-screen flex-col bg-[#FAF8F5] dark:bg-charcoal-950 text-charcoal-900 dark:text-gold-50 overflow-x-hidden">
      <Navbar />
      <main className="flex-1">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/home" element={<Home />} />
          <Route path="/watches" element={<ProductListing />} />
          <Route path="/watches/:id" element={<ProductDetail />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          <Route path="/cart" element={<ProtectedRoute><Cart /></ProtectedRoute>} />
          <Route path="/wishlist" element={<ProtectedRoute><Wishlist /></ProtectedRoute>} />
          <Route path="/checkout" element={<ProtectedRoute><Checkout /></ProtectedRoute>} />
          <Route path="/orders" element={<ProtectedRoute><Orders /></ProtectedRoute>} />

          <Route path="/admin/*" element={<ProtectedRoute allowedRoles={['admin']}><AdminDashboard /></ProtectedRoute>} />

          <Route path="*" element={<div className="py-24 text-center text-charcoal-400">404 — Page not found</div>} />
        </Routes>
      </main>
      <Footer />
    </div>
  )
}
