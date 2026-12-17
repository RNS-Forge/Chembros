import { useEffect } from 'react'
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import { CartProvider } from './context/CartContext'
import CartDrawer from './components/CartDrawer'
import AuthModal from './components/AuthModal'
import ProfileModal from './components/ProfileModal'

import HomePage from './views/HomePage'
import Fragrances from './views/Fragrances'
import ProductDetail from './views/ProductDetail'
import CheckoutPage from './views/CheckoutPage'
import OrderConfirmationPage from './views/OrderConfirmationPage'
import MyOrdersPage from './views/MyOrdersPage'
import DashboardPage from './views/DashboardPage'
import AdminPage from './views/AdminPage'
import OurStoryPage from './views/OurStoryPage'
import ContactPage from './views/ContactPage'
import FaqsPage from './views/FaqsPage'
import PrivacyPolicy from './views/PrivacyPolicy'
import TermsConditionsPage from './views/TermsConditionsPage'
import AuthPage from './views/AuthPage'
import SmoothScroll from './components/SmoothScroll'
import PrivacyPolicyPage from './views/PrivacyPolicy'

export default function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <Router>
          <SmoothScroll>
            <div className="w-full min-h-screen bg-white text-black selection:bg-neutral-200 overflow-x-clip font-['Inter',sans-serif]">
              {/* Global Slide-out Bag & Auth & Profile Modals */}
              <CartDrawer />
              <AuthModal />
              <ProfileModal />

              {/* Application Routes */}
              <Routes>
                <Route path="/" element={<HomePage />} />
                <Route path="/fragrances" element={<Fragrances />} />
                <Route path="/fragrances/:id" element={<ProductDetail />} />
                <Route path="/product/:id" element={<ProductDetail />} />
                <Route path="/checkout" element={<CheckoutPage />} />
                <Route path="/order-confirmation" element={<OrderConfirmationPage />} />
                <Route path="/order-confirmation/:orderNumber" element={<OrderConfirmationPage />} />
                <Route path="/my-orders" element={<MyOrdersPage />} />
                <Route path="/dashboard" element={<DashboardPage />} />
                <Route path="/admin" element={<AdminPage />} />
                <Route path="/our-story" element={<OurStoryPage />} />
                <Route path="/contact" element={<ContactPage />} />
                <Route path="/contact-us" element={<ContactPage />} />
                <Route path="/faqs" element={<FaqsPage />} />
                <Route path="/faq" element={<FaqsPage />} />
                <Route path="/privacy-policy" element={<PrivacyPolicy />} />
                <Route path="/terms-and-conditions" element={<TermsConditionsPage />} />
                <Route path="/terms" element={<TermsConditionsPage />} />
                <Route path="/auth" element={<AuthPage />} />
                <Route path="/login" element={<AuthPage />} />
                <Route path="/register" element={<AuthPage />} />
              </Routes>
            </div>
          </SmoothScroll>
        </Router>
      </CartProvider>
    </AuthProvider>
  )
}
