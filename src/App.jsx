
import './App.css'
import { Routes, Route } from 'react-router-dom'

import AdminLogin from './admin/AdminLogin.jsx'
import AdminDashboard from './admin/AdminDashboard.jsx'
import AddProduct from './admin/AddProduct.jsx'
import AcceptInvite from './admin/AcceptInvite.jsx'

import HomePage from './HomePage.jsx'
import ProductsPage from './ProductsPage.jsx'
import CartPage from './CartPage.jsx'
import CheckoutPage from './CheckoutPage.jsx'
import PaymentCallback from './PaymentCallback.jsx'

function App() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/products" element={<ProductsPage />} />
      <Route path="/cart" element={<CartPage />} />
      <Route path="/checkout" element={<CheckoutPage />} />

      <Route
        path="/payment/callback"
        element={<PaymentCallback />}
      />

      <Route path="/admin/login" element={<AdminLogin />} />
      <Route path="/admin/accept-invite" element={<AcceptInvite />} />
      <Route path="/admin/dashboard" element={<AdminDashboard />} />
      <Route path="/admin/products/new" element={<AddProduct />} />
    </Routes>
  )
}

export default App
