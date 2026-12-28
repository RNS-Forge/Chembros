'use client'
import React, { useState, useEffect, useRef } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import NavBar from '../components/NavBar'
import Footer from '../components/Footer'
import bottleImg from '../assets/bottle.png'
import { useCart } from '../context/CartContext'
import { useAuth } from '../context/AuthContext'
import { usePlatformSettings } from '../context/PlatformSettingsContext'
import { createOrderApi, verifyOrderPaymentApi, updateProfileApi, validateCouponApi } from '../services/api'
import { evaluateCoupon, getCouponOffersPreview, type CouponEvaluationResult } from '../lib/coupon-engine'
import { isPreOrderProduct } from '../lib/product-options'
import { trackBeginCheckout, trackAddShippingInfo, trackAddPaymentInfo } from '../lib/analytics'
import {
  Lock,
  CreditCard,
  Banknote,
  ArrowLeft,
  Loader2,
  CheckCircle2,
  AlertCircle,
  MapPin,
  Plus,
  Minus,
  Trash2,
  Sparkles,
  Phone,
  User as UserIcon,
  Mail,
  Home,
  ShieldCheck,
  ChevronDown,
  ChevronUp,
  Truck,
  Check,
  Zap,
  Tag,
  X,
  BadgePercent,
} from 'lucide-react'

declare global {
  interface Window {
    Cashfree?: (config: { mode: 'sandbox' | 'production' }) => {
      checkout: (options: {
        paymentSessionId: string
        redirectTarget?: '_modal' | '_self' | '_blank'
      }) => Promise<{ error?: { message: string }; paymentDetails?: unknown }>
    }
  }
}

export default function CheckoutPage() {
  const { items, subtotal, clearCart, updateQuantity, removeFromCart } = useCart()
  const { user, isAuthenticated, openAuthModal } = useAuth()
  const { settings } = usePlatformSettings()
  const navigate = useNavigate()

  const hasSavedAddress = Boolean(user?.shipping_address && user.shipping_address.trim().length > 0)
  const [useNewAddress, setUseNewAddress] = useState(!hasSavedAddress)
  const [mobileSummaryOpen, setMobileSummaryOpen] = useState(false)

  // Customer Contact
  const [customerName, setCustomerName] = useState(user?.name || '')
  const [customerEmail, setCustomerEmail] = useState(user?.email || '')
  const [customerPhone, setCustomerPhone] = useState(user?.phone || '')

  // Granular Delivery Address
  const [flatBuilding, setFlatBuilding] = useState('')
  const [streetArea, setStreetArea] = useState('')
  const [landmark, setLandmark] = useState('')
  const [city, setCity] = useState(user?.city || '')
  const [stateName, setStateName] = useState(user?.state || '')
  const [pinCode, setPinCode] = useState(user?.pincode || '')

  // PIN code autofill lookup states
  const [isPinLoading, setIsPinLoading] = useState(false)
  const [pinSuccess, setPinSuccess] = useState(false)
  const [pinError, setPinError] = useState<string | null>(null)

  const [saveAsDefault, setSaveAsDefault] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Delivery Method Selection (Standard vs Express Priority)
  const [selectedDeliveryMethod, setSelectedDeliveryMethod] = useState<'STANDARD' | 'EXPRESS'>('STANDARD')

  // Coupon & Offers State (Swiggy / Zomato / Myntra style)
  const couponsEnabled = settings.enable_coupons !== false
  const [couponInput, setCouponInput] = useState('')
  const [appliedCoupon, setAppliedCoupon] = useState<CouponEvaluationResult | null>(null)
  const [couponLoading, setCouponLoading] = useState(false)
  const [couponError, setCouponError] = useState<string | null>(null)
  const [couponNotice, setCouponNotice] = useState<string | null>(null)
  const [isOffersModalOpen, setIsOffersModalOpen] = useState(false)

  const couponLineItems = items.map((i) => ({
    product_id: i.product.id,
    slug: i.product.slug,
    name: i.product.name,
    price: i.product.price,
    quantity: i.quantity,
    volume_ml: i.product.volume_ml,
  }))

  const availableOffers = couponsEnabled
    ? getCouponOffersPreview(couponLineItems, settings)
    : []

  // Auto-revalidate or remove applied coupon instantly if user changes bag contents
  useEffect(() => {
    if (!appliedCoupon) return
    if (!couponsEnabled) {
      setAppliedCoupon(null)
      setCouponNotice(`Coupon ${appliedCoupon.code} removed because coupons are currently disabled.`)
      return
    }
    const recheck = evaluateCoupon(appliedCoupon.code, couponLineItems, settings)
    if (!recheck.valid) {
      const prevCode = appliedCoupon.code
      setAppliedCoupon(null)
      setCouponError(null)
      setCouponNotice(`Coupon ${prevCode} removed — ${recheck.message}`)
    } else if (
      recheck.discount_amount !== appliedCoupon.discount_amount ||
      recheck.extra_items_count !== appliedCoupon.extra_items_count
    ) {
      setAppliedCoupon(recheck)
    }
  }, [items, settings.enable_coupons, settings.coupons])

  const handleApplyCoupon = async (explicitCode?: string) => {
    const codeToTry = (explicitCode !== undefined ? explicitCode : couponInput).trim().toUpperCase()
    if (!codeToTry) {
      setCouponError('Please enter a coupon code.')
      return
    }
    setCouponLoading(true)
    setCouponError(null)
    setCouponNotice(null)
    try {
      const res = await validateCouponApi(codeToTry, couponLineItems)
      if (!res.valid) {
        setCouponError(res.message || `Coupon "${codeToTry}" cannot be applied.`)
        return
      }
      setAppliedCoupon(res)
      setCouponInput(res.code)
      setCouponError(null)
      setCouponNotice(null)
      setIsOffersModalOpen(false)
    } catch (err: any) {
      setCouponError(err?.message || 'Unable to verify coupon right now. Please try again.')
    } finally {
      setCouponLoading(false)
    }
  }

  const handleRemoveCoupon = () => {
    setAppliedCoupon(null)
    setCouponInput('')
    setCouponError(null)
    setCouponNotice(null)
  }

  // Payment Method: 100% Online Pre-Payment via Cashfree
  const selectedPaymentMethod = 'ONLINE'

  // Populate user profile address if signed in
  useEffect(() => {
    if (user) {
      if (user.name) setCustomerName(user.name)
      if (user.email) setCustomerEmail(user.email)
      if (user.phone) setCustomerPhone(user.phone)
      if (user.shipping_address) {
        setFlatBuilding(user.shipping_address)
        setCity(user.city || '')
        setStateName(user.state || 'Tamil Nadu')
        setPinCode(user.pincode || '')
        setUseNewAddress(false)
      }
    }
  }, [user])

  // Instant Postal PIN Code Lookup (India Post API)
  const handlePinCodeChange = async (value: string) => {
    const cleaned = value.replace(/\D/g, '').slice(0, 6)
    setPinCode(cleaned)
    setPinError(null)

    if (cleaned.length === 6) {
      setIsPinLoading(true)
      try {
        const res = await fetch(`https://api.postalpincode.in/pincode/${cleaned}`)
        const data = await res.json()

        if (Array.isArray(data) && data[0]?.Status === 'Success' && data[0]?.PostOffice?.length > 0) {
          const po = data[0].PostOffice[0]
          setCity(po.District || po.Division || '')
          setStateName(po.State || '')
          setPinSuccess(true)
          setPinError(null)
        } else {
          setPinError('Invalid PIN code. Please verify.')
          setPinSuccess(false)
        }
      } catch (err) {
        console.warn('PIN API lookup failed, falling back to manual entry:', err)
      } finally {
        setIsPinLoading(false)
      }
    } else {
      setPinSuccess(false)
    }
  }

  // Calculate dynamic delivery fee based on location rates and thresholds
  const deliveryChargesEnabled = settings.enable_delivery_charges !== false
  const locationRatesEnabled = settings.enable_location_delivery_rates !== false
  const effectiveState = (!useNewAddress && user?.state ? user.state : stateName).trim().toLowerCase()
  let matchedLocationFee: number | null = null
  let defaultZoneFee: number | null = null
  if (deliveryChargesEnabled && locationRatesEnabled && Array.isArray(settings.location_delivery_rates)) {
    for (const loc of settings.location_delivery_rates) {
      if (!loc.states) continue
      const stateList = loc.states.split(',').map((s: string) => s.trim().toLowerCase()).filter(Boolean)
      if (stateList.some((s: string) => s.includes('all other'))) {
        defaultZoneFee = Number(loc.fee)
        continue
      }
      if (effectiveState && stateList.some((s: string) => s && (effectiveState.includes(s) || s.includes(effectiveState)))) {
        matchedLocationFee = Number(loc.fee)
        break
      }
    }
  }

  const baseStandardFee = !deliveryChargesEnabled
    ? 0
    : matchedLocationFee !== null
    ? matchedLocationFee
    : defaultZoneFee !== null
    ? defaultZoneFee
    : (typeof settings.default_delivery_fee === 'number' ? settings.default_delivery_fee : 100)

  const couponDiscount = appliedCoupon?.valid ? appliedCoupon.discount_amount : 0
  const netSubtotal = Math.max(0, Math.round((subtotal - couponDiscount) * 100) / 100)

  const freeThreshold = typeof settings.free_shipping_threshold === 'number' ? settings.free_shipping_threshold : 1500
  const isFreeShipping = !deliveryChargesEnabled || (settings.enable_free_shipping !== false && netSubtotal >= freeThreshold)
  const standardShippingCost = isFreeShipping ? 0 : baseStandardFee

  const expressAddonFee = typeof settings.express_dispatch_fee === 'number' ? settings.express_dispatch_fee : 150
  const expressShippingCost = standardShippingCost + expressAddonFee

  const deliveryMethodsEnabled = settings.enable_delivery_methods !== false
  const expressEnabled = deliveryMethodsEnabled && Boolean(settings.enable_express_dispatch)

  const finalShippingFee = (deliveryMethodsEnabled && selectedDeliveryMethod === 'EXPRESS' && expressEnabled)
    ? expressShippingCost
    : standardShippingCost

  const finalTotal = Math.round((netSubtotal + finalShippingFee) * 100) / 100

  // 18% GST (9% CGST + 9% SGST) breakdown included in discounted net formulation prices
  const totalGst = netSubtotal > 0 ? netSubtotal - netSubtotal / 1.18 : 0
  const cgst = Math.ceil(totalGst / 2)
  const sgst = Math.floor(totalGst / 2)

  const hasTrackedCheckoutRef = useRef(false)
  useEffect(() => {
    if (!hasTrackedCheckoutRef.current && items.length > 0) {
      hasTrackedCheckoutRef.current = true
      trackBeginCheckout(items, finalTotal)
    }
  }, [items.length])

  // Max Cart Value Limit enforcement
  const maxCartLimit = settings.max_cart_value || 0
  const isMaxCartExceeded = maxCartLimit > 0 && subtotal > maxCartLimit

  // Guest checkout permission enforcement
  const allowGuestCheckout = settings.allow_guest_checkout !== false
  const hasPreOrderItem = items.some((i) => isPreOrderProduct(i.product))

  const [simulationModal, setSimulationModal] = useState<{
    orderNumber: string
    cfOrderId: string
    sessionId: string
    amount: number
  } | null>(null)

  if (items.length === 0) {
    return (
      <div className="w-full min-h-screen bg-[#FAFAF9] flex flex-col items-center">
        <NavBar />
        <main className="w-full max-w-[1583px] px-4 sm:px-6 md:px-8 lg:px-10 xl:px-12 flex-1 flex flex-col items-center justify-center p-6 text-center pt-28 sm:pt-36">
          <div className="w-16 h-16 rounded-full bg-neutral-200/60 flex items-center justify-center text-black mb-4">
            <Lock className="w-6 h-6 stroke-[1.5]" />
          </div>
          <h2 className="font-['Cinzel',serif] text-xl sm:text-2xl font-bold tracking-wider uppercase text-black">
            Your Bag is Empty
          </h2>
          <p className="text-xs text-neutral-500 mt-2 mb-6 max-w-xs font-sans">
            Select from our molecular extrait formulations before proceeding to checkout.
          </p>
          <Link
            to="/fragrances"
            className="px-8 py-3 bg-black hover:bg-neutral-800 text-white rounded-full text-xs uppercase tracking-widest font-medium transition-all active:scale-95 shadow-md"
          >
            Explore Fragrances
          </Link>
        </main>
        <Footer />
      </div>
    )
  }

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault()

    if (isMaxCartExceeded) {
      setError(`Your cart subtotal (₹${subtotal.toLocaleString('en-IN')}) exceeds the maximum allowed order limit of ₹${maxCartLimit.toLocaleString('en-IN')}. Please adjust quantities.`)
      return
    }

    const finalName = !useNewAddress && user?.name ? user.name : customerName.trim()
    const finalEmail = user?.email || customerEmail.trim()
    const finalPhone = !useNewAddress && user?.phone ? user.phone : customerPhone.trim()

    let finalAddress = ''
    if (!useNewAddress && user?.shipping_address) {
      finalAddress = user.shipping_address
    } else {
      const parts = [flatBuilding.trim(), streetArea.trim(), landmark.trim() ? `Near ${landmark.trim()}` : '']
      finalAddress = parts.filter(Boolean).join(', ')
    }

    const finalCity = !useNewAddress && user?.city ? user.city : city.trim()
    const finalState = !useNewAddress && user?.state ? user.state : stateName.trim()
    const finalPin = !useNewAddress && user?.pincode ? user.pincode : pinCode.trim()

    if (!finalName || !finalEmail || !finalPhone || !finalAddress || !finalCity || !finalPin || finalPin.length !== 6) {
      setError('Please provide a complete address with a valid 6-digit PIN code.')
      return
    }

    setLoading(true)
    setError(null)

    try {
      if (isAuthenticated && useNewAddress && saveAsDefault) {
        try {
          await updateProfileApi({
            name: finalName,
            phone: finalPhone,
            shipping_address: finalAddress,
            city: finalCity,
            state: finalState,
            pincode: finalPin,
          })
        } catch (profileErr) {
          console.warn('Could not update profile address default:', profileErr)
        }
      }

      const formattedShippingAddress = `${finalAddress}, ${finalCity}, ${finalState} - ${finalPin}`

      trackAddShippingInfo(items, finalTotal, selectedDeliveryMethod)
      trackAddPaymentInfo(items, finalTotal, { email: finalEmail, phone: finalPhone })

      const orderRes = await createOrderApi({
        customer_name: finalName,
        customer_email: finalEmail,
        customer_phone: finalPhone,
        shipping_address: formattedShippingAddress,
        shipping_fee: finalShippingFee,
        payment_method: selectedPaymentMethod,
        delivery_method: selectedDeliveryMethod,
        coupon_code: appliedCoupon?.valid ? appliedCoupon.code : undefined,
        items: items.map((i) => ({
          product_id: i.product.id,
          slug: i.product.slug,
          name: i.product.name,
          price: i.product.price,
          quantity: i.quantity,
          volume_ml: i.product.volume_ml,
        })),
      })

      // 1. Direct Order Placement (Test Mode: when PAYMENT=false, Cashfree API is bypassed)
      if (orderRes.payment_bypass || (!orderRes.payment_session_id && orderRes.order_number)) {
        clearCart()
        navigate(`/order-confirmation?order_number=${orderRes.order_number}&status=PAID`)
        return
      }

      // 2. Online Cashfree Gateway Processing
      let cashfreeLoaded = false
      if (typeof window.Cashfree === 'function' && orderRes.payment_session_id && orderRes.cashfree_order_id) {
        try {
          const cashfree = window.Cashfree({
            mode: orderRes.cf_environment === 'PRODUCTION' ? 'production' : 'sandbox',
          })
          cashfreeLoaded = true
          const result = await cashfree.checkout({
            paymentSessionId: orderRes.payment_session_id,
            redirectTarget: '_modal',
          })

          if (result && result.error) {
            setError(result.error.message || 'Payment window closed or cancelled.')
            setLoading(false)
            return
          }

          const verifyRes = await verifyOrderPaymentApi(orderRes.order_number, orderRes.cashfree_order_id)
          if (verifyRes.status === 'success' || verifyRes.status === 'PAID') {
            clearCart()
            navigate(`/order-confirmation?order_number=${verifyRes.order_number}&status=${verifyRes.status}`)
            return
          } else {
            setError('Payment verification pending. If debited, your order will confirm automatically.')
          }
        } catch (cfErr: any) {
          console.warn('Cashfree modal closed:', cfErr)
          setError(cfErr?.message || 'Payment window was closed.')
        } finally {
          setLoading(false)
        }
      }

      // Sandbox Fallback Simulation Modal
      if (
        (!cashfreeLoaded || orderRes.cf_environment === 'SANDBOX') &&
        orderRes.cf_environment !== 'PRODUCTION' &&
        orderRes.payment_session_id &&
        orderRes.cashfree_order_id
      ) {
        setSimulationModal({
          orderNumber: orderRes.order_number,
          cfOrderId: orderRes.cashfree_order_id,
          sessionId: orderRes.payment_session_id,
          amount: orderRes.total_amount,
        })
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Could not initialize order with payment gateway.')
    } finally {
      setLoading(false)
    }
  }

  const handleSimulatedPaymentSuccess = async () => {
    if (!simulationModal) return
    setLoading(true)
    try {
      const verifyRes = await verifyOrderPaymentApi(simulationModal.orderNumber, simulationModal.cfOrderId)
      clearCart()
      navigate(`/order-confirmation?order_number=${verifyRes.order_number}&status=${verifyRes.status}`)
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Payment verification failed.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="w-full min-h-screen bg-[#FAFAF9] flex flex-col items-center">
      <NavBar />

      <main className="w-full max-w-[1583px] px-4 sm:px-6 md:px-8 lg:px-10 xl:px-12 pt-[108px] sm:pt-32 pb-16 flex-1">
        {/* Navigation Breadcrumb Bar */}
        <div className="mb-6 sm:mb-8 flex items-center justify-between">
          <Link
            to="/fragrances"
            className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-neutral-500 hover:text-black transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Return to collection</span>
          </Link>
        </div>

        {/* Guest Auth Banner if Guest Checkout is allowed and user is not signed in */}
        {!isAuthenticated && allowGuestCheckout && (
          <div className="mb-8 p-4 sm:p-5 bg-white border border-black/5 rounded-2xl shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start sm:items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-black/5 flex items-center justify-center shrink-0 mt-0.5 sm:mt-0">
                <Lock className="w-4 h-4 text-black" />
              </div>
              <div>
                <p className="text-xs font-semibold text-black">Already have an account?</p>
                <p className="text-[11px] text-neutral-500">Sign in to load your saved delivery addresses in 1 click.</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                if (typeof openAuthModal === 'function') openAuthModal()
                else navigate('/login?redirect=/checkout')
              }}
              className="px-5 py-2 bg-black text-white rounded-full text-xs uppercase tracking-wider font-medium text-center shrink-0 hover:bg-neutral-800 transition-colors cursor-pointer"
            >
              Sign In
            </button>
          </div>
        )}

        {/* Mobile Collapsible Order Summary */}
        <div className="lg:hidden mb-6 bg-white border border-black/5 rounded-2xl overflow-hidden shadow-xs">
          <button
            type="button"
            onClick={() => setMobileSummaryOpen(!mobileSummaryOpen)}
            className="w-full p-4 flex items-center justify-between text-left cursor-pointer"
          >
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-black">
              <span>Order Summary ({items.reduce((s, i) => s + i.quantity, 0)} items)</span>
              {mobileSummaryOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            </div>
            <span className="text-sm font-bold text-black font-mono">₹{finalTotal.toLocaleString('en-IN')}</span>
          </button>

          {mobileSummaryOpen && (
            <div className="px-4 pb-4 pt-1 border-t border-black/5 space-y-3">
              {items.map(({ product, quantity }) => (
                <div key={product.id} className="flex items-center justify-between text-xs py-2 border-b border-neutral-100 last:border-none">
                  <span className="text-neutral-700 font-medium">
                    {product.name} <span className="text-neutral-400 font-mono">× {quantity}</span>
                  </span>
                  <span className="font-mono text-black font-semibold">₹{(product.price * quantity).toLocaleString('en-IN')}</span>
                </div>
              ))}
              <div className="pt-2 text-xs text-neutral-500 space-y-1.5">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span className="font-mono text-black">₹{subtotal.toLocaleString('en-IN')}</span>
                </div>
                {appliedCoupon?.valid && couponDiscount > 0 && (
                  <div className="flex justify-between text-emerald-700 font-medium">
                    <span>Coupon ({appliedCoupon.code})</span>
                    <span className="font-mono">−₹{couponDiscount.toLocaleString('en-IN')}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span>Shipping (Standard)</span>
                  <span className="text-emerald-700 font-medium">{finalShippingFee === 0 ? 'Complimentary Free' : `₹${finalShippingFee}`}</span>
                </div>
                <div className="flex justify-between">
                  <span>CGST @ 9%</span>
                  <span className="font-mono text-black">₹{cgst.toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between">
                  <span>SGST @ 9%</span>
                  <span className="font-mono text-black">₹{sgst.toLocaleString('en-IN')}</span>
                </div>
                <p className="text-[10px] text-neutral-400 pt-0.5">
                  All prices are inclusive of 18% GST (9% CGST + 9% SGST).
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Mobile Always-Visible Apply Coupon Strip */}
        {couponsEnabled && (
          <div className="lg:hidden mb-6 bg-white border border-black/5 rounded-2xl p-4 shadow-xs space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-black">
                <Tag className="w-3.5 h-3.5" />
                <span>{appliedCoupon?.valid ? `Applied: ${appliedCoupon.code}` : 'Apply Coupon'}</span>
              </span>
              {appliedCoupon?.valid ? (
                <button
                  type="button"
                  onClick={handleRemoveCoupon}
                  className="text-[11px] font-mono uppercase tracking-wider text-rose-600 font-semibold cursor-pointer"
                >
                  Remove
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setIsOffersModalOpen(true)}
                  className="text-[11px] font-mono uppercase tracking-wider text-emerald-700 font-semibold cursor-pointer"
                >
                  {availableOffers.length > 0 ? `View Offers (${availableOffers.length})` : 'Enter Code'}
                </button>
              )}
            </div>

            {appliedCoupon?.valid ? (
              <div className="p-2.5 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-between gap-2 text-[11px] text-emerald-900">
                <span className="font-medium leading-snug">{appliedCoupon.message}</span>
                <span className="font-mono font-bold shrink-0">−₹{couponDiscount.toLocaleString('en-IN')}</span>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={couponInput}
                  onChange={(e) => {
                    setCouponInput(e.target.value.toUpperCase())
                    if (couponError) setCouponError(null)
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault()
                      handleApplyCoupon()
                    }
                  }}
                  placeholder="Enter coupon code"
                  className="flex-1 min-w-0 px-3 py-2 rounded-xl bg-neutral-50 border border-neutral-300 text-xs font-mono uppercase tracking-wider text-black focus:outline-none focus:border-black"
                />
                <button
                  type="button"
                  disabled={couponLoading}
                  onClick={() => handleApplyCoupon()}
                  className="px-4 py-2 rounded-xl bg-black text-white text-[11px] font-mono uppercase tracking-wider font-semibold cursor-pointer disabled:opacity-50 shrink-0"
                >
                  {couponLoading ? '...' : 'Apply'}
                </button>
              </div>
            )}

            {couponError && (
              <p className="text-[11px] text-rose-600 flex items-start gap-1.5 leading-snug">
                <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                <span>{couponError}</span>
              </p>
            )}
            {couponNotice && (
              <p className="text-[11px] text-amber-800 bg-amber-50 border border-amber-200 rounded-lg px-2.5 py-1.5 leading-snug">
                {couponNotice}
              </p>
            )}
          </div>
        )}

        {/* 7:5 Ratio Grid: Left Shipping Form & Right Bag Summary */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 xl:gap-12 items-start">
          
          {/* LEFT COLUMN: Shipping, Delivery & Payment Form */}
          <div className="lg:col-span-7 bg-white border border-black/5 rounded-3xl p-5 sm:p-7 md:p-9 shadow-xs space-y-6">
            
            {/* Step 1: Contact Header */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-black/5 pb-3">
              <h2 className="font-['Cinzel',serif] text-base sm:text-lg font-bold tracking-wider uppercase text-black">
                {isAuthenticated ? '1. Delivery & Contact' : 'Delivery & Client Information'}
              </h2>
              <span className="text-[10px] font-mono tracking-widest text-emerald-700 uppercase bg-emerald-50 px-2.5 py-1 rounded-md font-semibold whitespace-nowrap shrink-0">
                {settings.default_courier || 'Blue Dart Express'}
              </span>
            </div>

            {error && (
              <div className="p-3.5 bg-red-50 border border-red-200 rounded-xl flex items-start gap-2.5 text-xs text-red-700 animate-in fade-in">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            {isMaxCartExceeded && (
              <div className="p-4 bg-amber-50 border border-amber-200 rounded-2xl flex items-start gap-3 text-xs text-amber-900 animate-in fade-in">
                <AlertCircle className="w-5 h-5 shrink-0 text-amber-700 mt-0.5" />
                <div>
                  <p className="font-bold uppercase tracking-wider text-[11px]">Maximum Order Limit Exceeded</p>
                  <p className="text-neutral-700 mt-0.5 leading-relaxed">
                    Your cart subtotal is ₹{subtotal.toLocaleString('en-IN')}, exceeding the allowed maximum order limit of ₹{maxCartLimit.toLocaleString('en-IN')}. Please reduce cart quantities to proceed with checkout.
                  </p>
                </div>
              </div>
            )}

            {/* CHECKOUT ACCESS GATE: If Guest Checkout is disabled and user is not signed in */}
            {!isAuthenticated && !allowGuestCheckout ? (
              <div className="py-12 px-6 sm:px-10 flex flex-col items-center justify-center text-center space-y-6">
                <div className="w-16 h-16 rounded-full bg-neutral-100 flex items-center justify-center text-black border border-neutral-200 shadow-xs">
                  <Lock className="w-7 h-7 stroke-[1.5]" />
                </div>

                <div className="space-y-2 max-w-md">
                  <span className="text-[10px] font-mono tracking-[0.25em] uppercase text-neutral-400">
                    CLIENT AUTHENTICATION REQUIRED
                  </span>
                  <h3 className="font-['Cinzel',serif] text-xl sm:text-2xl font-bold tracking-wider uppercase text-black">
                    Sign In to Checkout
                  </h3>
                  <p className="text-xs text-neutral-600 leading-relaxed font-sans">
                    Guest checkout is currently disabled by atelier administration. Clients must sign in or register before checking out to place an order, view live delivery telemetry, and access official tax invoices.
                  </p>
                </div>

                <div className="flex flex-col sm:flex-row items-center justify-center gap-3 w-full max-w-sm pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      if (typeof openAuthModal === 'function') openAuthModal()
                      else navigate('/login?redirect=/checkout')
                    }}
                    className="w-full sm:w-auto px-8 py-3.5 bg-black hover:bg-neutral-800 text-white rounded-2xl text-xs font-semibold uppercase tracking-widest transition-all cursor-pointer shadow-lg active:scale-95"
                  >
                    Sign In / Register to Place Order
                  </button>
                </div>

                <div className="pt-6 border-t border-neutral-100 w-full max-w-sm flex items-center justify-center gap-4 text-[10px] font-mono text-neutral-400 uppercase tracking-wider">
                  <span>Instant OTP Login</span>
                  <span>•</span>
                  <span>Encrypted Telemetry</span>
                </div>
              </div>
            ) : (
              <form onSubmit={handleCheckout} className="space-y-6">
              
                {/* SAVED ADDRESS PROFILE OPTION FOR SIGNED-IN CLIENTS */}
                {isAuthenticated && user?.shipping_address && !useNewAddress && (
                  <div className="p-4 sm:p-6 rounded-2xl border-2 border-black bg-neutral-50/70 relative">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-start gap-3 min-w-0 flex-1">
                        <div className="w-5 h-5 shrink-0 rounded-full border-2 border-black flex items-center justify-center mt-0.5">
                          <div className="w-2.5 h-2.5 bg-black rounded-full" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                            <span className="text-xs font-bold text-black uppercase tracking-wider leading-snug">
                              {user.name || 'Recipient'}
                            </span>
                            <span className="px-2 py-0.5 bg-black text-white text-[9px] uppercase font-mono tracking-widest rounded-full whitespace-nowrap shrink-0">
                              Saved Primary
                            </span>
                          </div>
                          <p className="text-xs text-neutral-700 mt-1.5 font-medium leading-relaxed break-words">
                            {user.shipping_address}
                          </p>
                          {(user.city || user.state || user.pincode) && (
                            <p className="text-xs text-neutral-500 mt-0.5 font-mono">
                              {[user.city, user.state].filter(Boolean).join(', ')}{user.pincode ? ` - ${user.pincode}` : ''}
                            </p>
                          )}
                          {user.phone && (
                            <p className="text-xs text-neutral-500 mt-1 font-mono">
                              Phone: {user.phone}
                            </p>
                          )}
                        </div>
                      </div>
                      <Home className="w-4 h-4 text-neutral-400 shrink-0 mt-0.5" />
                    </div>

                    <button
                      type="button"
                      onClick={() => setUseNewAddress(true)}
                      className="mt-4 pt-3 border-t border-black/5 text-[11px] font-mono tracking-wider uppercase text-neutral-700 hover:text-black flex items-center gap-1.5 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Enter a different delivery address</span>
                    </button>
                  </div>
                )}

                {/* GRANULAR ADDRESS FIELDS WITH AUTOFILL */}
                {(useNewAddress || !isAuthenticated || !user?.shipping_address) && (
                  <div className="space-y-4">
                    {isAuthenticated && user?.shipping_address && (
                      <div className="flex items-center justify-between pb-2 border-b border-black/5">
                        <span className="text-xs font-semibold text-black uppercase tracking-wider">New Shipping Details</span>
                        <button
                          type="button"
                          onClick={() => setUseNewAddress(false)}
                          className="text-[11px] font-mono text-neutral-500 hover:text-black underline cursor-pointer"
                        >
                          Use saved profile
                        </button>
                      </div>
                    )}

                    {/* Recipient Name & Phone */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-[11px] font-mono font-medium text-neutral-600 mb-1.5 uppercase tracking-wider">
                          Full Name *
                        </label>
                        <div className="relative">
                          <UserIcon className="absolute left-3.5 top-3.5 w-4 h-4 text-neutral-400" />
                          <input
                            type="text"
                            required
                            value={customerName}
                            onChange={(e) => setCustomerName(e.target.value)}
                            placeholder="Your full name"
                            className="w-full pl-10 pr-4 py-3 bg-neutral-50/80 border border-neutral-300 rounded-xl text-xs text-black focus:outline-none focus:ring-1 focus:ring-black focus:border-black transition-all"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-[11px] font-mono font-medium text-neutral-600 mb-1.5 uppercase tracking-wider">
                          Phone Number (For Delivery OTP) *
                        </label>
                        <div className="relative">
                          <Phone className="absolute left-3.5 top-3.5 w-4 h-4 text-neutral-400" />
                          <input
                            type="tel"
                            required
                            value={customerPhone}
                            onChange={(e) => setCustomerPhone(e.target.value)}
                            placeholder="+91 98765 43210"
                            className="w-full pl-10 pr-4 py-3 bg-neutral-50/80 border border-neutral-300 rounded-xl text-xs text-black focus:outline-none focus:ring-1 focus:ring-black focus:border-black transition-all"
                          />
                        </div>
                      </div>
                    </div>

                    {!isAuthenticated && (
                      <div>
                        <label className="block text-[11px] font-mono font-medium text-neutral-600 mb-1.5 uppercase tracking-wider">
                          Email Address (For Tax Invoice & Waybill Tracking) *
                        </label>
                        <div className="relative">
                          <Mail className="absolute left-3.5 top-3.5 w-4 h-4 text-neutral-400" />
                          <input
                            type="email"
                            required
                            value={customerEmail}
                            onChange={(e) => setCustomerEmail(e.target.value)}
                            placeholder="you@domain.com"
                            className="w-full pl-10 pr-4 py-3 bg-neutral-50/80 border border-neutral-300 rounded-xl text-xs text-black focus:outline-none focus:ring-1 focus:ring-black focus:border-black transition-all"
                          />
                        </div>
                      </div>
                    )}

                    {/* Postal PIN Code with Real-Time Validation */}
                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <label className="block text-[11px] font-mono font-medium text-neutral-600 uppercase tracking-wider">
                          Postal PIN Code (Auto-fills City & State) *
                        </label>
                        {pinSuccess && (
                          <span className="text-[10px] text-emerald-600 font-mono flex items-center gap-1 font-semibold">
                            <Check className="w-3 h-3" /> Valid Indian PIN
                          </span>
                        )}
                        {pinError && (
                          <span className="text-[10px] text-rose-600 font-mono font-semibold">
                            {pinError}
                          </span>
                        )}
                      </div>
                      <div className="relative">
                        <MapPin className="absolute left-3.5 top-3.5 w-4 h-4 text-neutral-400" />
                        <input
                          type="text"
                          required
                          maxLength={6}
                          value={pinCode}
                          onChange={(e) => handlePinCodeChange(e.target.value)}
                          placeholder="e.g. 641031"
                          className="w-full pl-10 pr-10 py-3 bg-neutral-50/80 border border-neutral-300 rounded-xl text-xs text-black font-mono focus:outline-none focus:ring-1 focus:ring-black focus:border-black transition-all"
                        />
                        {isPinLoading && (
                          <Loader2 className="absolute right-3.5 top-3.5 w-4 h-4 text-neutral-400 animate-spin" />
                        )}
                      </div>
                    </div>

                    {/* House / Flat & Street */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-[11px] font-mono font-medium text-neutral-600 mb-1.5 uppercase tracking-wider">
                          Flat, House No., Building *
                        </label>
                        <input
                          type="text"
                          required
                          value={flatBuilding}
                          onChange={(e) => setFlatBuilding(e.target.value)}
                          placeholder="e.g. Penthouse 4B, Emerald Heights"
                          className="w-full px-3.5 py-3 bg-neutral-50/80 border border-neutral-300 rounded-xl text-xs text-black focus:outline-none focus:ring-1 focus:ring-black focus:border-black transition-all"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] font-mono font-medium text-neutral-600 mb-1.5 uppercase tracking-wider">
                          Street, Sector, Area *
                        </label>
                        <input
                          type="text"
                          required
                          value={streetArea}
                          onChange={(e) => setStreetArea(e.target.value)}
                          placeholder="e.g. Narasimhanaickenpalayam"
                          className="w-full px-3.5 py-3 bg-neutral-50/80 border border-neutral-300 rounded-xl text-xs text-black focus:outline-none focus:ring-1 focus:ring-black focus:border-black transition-all"
                        />
                      </div>
                    </div>

                    {/* Landmark, City & State */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div>
                        <label className="block text-[11px] font-mono font-medium text-neutral-600 mb-1.5 uppercase tracking-wider">
                          Landmark (Optional)
                        </label>
                        <input
                          type="text"
                          value={landmark}
                          onChange={(e) => setLandmark(e.target.value)}
                          placeholder="Near Metro Station"
                          className="w-full px-3.5 py-3 bg-neutral-50/80 border border-neutral-300 rounded-xl text-xs text-black focus:outline-none focus:ring-1 focus:ring-black focus:border-black transition-all"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] font-mono font-medium text-neutral-600 mb-1.5 uppercase tracking-wider">
                          City / District *
                        </label>
                        <input
                          type="text"
                          required
                          value={city}
                          onChange={(e) => setCity(e.target.value)}
                          placeholder="Coimbatore"
                          className="w-full px-3.5 py-3 bg-neutral-50/80 border border-neutral-300 rounded-xl text-xs text-black focus:outline-none focus:ring-1 focus:ring-black focus:border-black transition-all"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] font-mono font-medium text-neutral-600 mb-1.5 uppercase tracking-wider">
                          State *
                        </label>
                        <input
                          type="text"
                          required
                          value={stateName}
                          onChange={(e) => setStateName(e.target.value)}
                          placeholder="Tamil Nadu"
                          className="w-full px-3.5 py-3 bg-neutral-50/80 border border-neutral-300 rounded-xl text-xs text-black focus:outline-none focus:ring-1 focus:ring-black focus:border-black transition-all"
                        />
                      </div>
                    </div>

                    {isAuthenticated && (
                      <label className="flex items-center gap-2 pt-2 cursor-pointer select-none">
                        <input
                          type="checkbox"
                          checked={saveAsDefault}
                          onChange={(e) => setSaveAsDefault(e.target.checked)}
                          className="w-4 h-4 rounded text-black border-neutral-300 focus:ring-black accent-black"
                        />
                        <span className="text-xs text-neutral-700">
                          Save this address as my primary default delivery destination
                        </span>
                      </label>
                    )}
                  </div>
                )}

                {/* STEP 2: PAYMENT METHOD (PREPAID ONLY) */}
                <div className="pt-4 border-t border-black/5">
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                    <h3 className="font-['Cinzel',serif] text-sm font-bold tracking-wider uppercase text-black">
                      2. Payment Method
                    </h3>
                    <span className="text-[10px] font-mono text-neutral-400 uppercase whitespace-nowrap shrink-0">ONLINE PREPAID ONLY</span>
                  </div>

                  <div className="space-y-3">
                    {/* Method: Online Pre-Payment via Cashfree */}
                    <div className="p-4 rounded-2xl border border-black bg-neutral-50 ring-1 ring-black flex items-center justify-between gap-3">
                      <div className="flex items-start sm:items-center gap-3 min-w-0 flex-1">
                        <div className="w-9 h-9 shrink-0 rounded-full bg-white flex items-center justify-center text-black border border-neutral-200 shadow-2xs">
                          <CreditCard className="w-4 h-4" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                            <h4 className="text-xs font-bold text-black uppercase tracking-wider leading-snug">
                              Online Pre-Payment (Cashfree Gateway)
                            </h4>
                            <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-800 uppercase font-semibold whitespace-nowrap shrink-0">
                              100% Secure
                            </span>
                          </div>
                          <p className="text-[11px] text-neutral-500 mt-0.5 leading-snug">
                            UPI (GPay, PhonePe, Paytm), Credit &amp; Debit Cards, NetBanking
                          </p>
                        </div>
                      </div>
                      <div className="w-5 h-5 shrink-0 rounded-full border border-black bg-black text-white flex items-center justify-center">
                        <Check className="w-3 h-3 stroke-[3]" />
                      </div>
                    </div>

                    {/* Notice: Pre-Book Item Full Payment */}
                    {hasPreOrderItem && (
                      <div className="p-4 rounded-2xl bg-rose-50/90 border border-rose-200 text-rose-950 space-y-1">
                        <div className="flex items-center gap-2 font-semibold text-xs text-rose-900 tracking-wider font-mono">
                          <Sparkles className="w-4 h-4 text-rose-700 shrink-0" />
                          <span>PRE-BOOKING ORDER · FULL PAYMENT UPFRONT</span>
                        </div>
                        <p className="text-[11px] text-rose-900/90 leading-relaxed pl-6">
                          This order includes a limited-time pre-book item. Full payment is collected now to reserve your piece for priority dispatch once the drop releases.
                        </p>
                      </div>
                    )}

                    {/* Notice: No Cancellation & No Refund */}
                    <div className="p-4 rounded-2xl bg-amber-50/80 border border-amber-200 text-amber-950 space-y-1">
                      <div className="flex items-center gap-2 font-semibold text-xs text-amber-900 tracking-wider font-mono">
                        <AlertCircle className="w-4 h-4 text-amber-700 shrink-0" />
                        <span>IMPORTANT: NON-CANCELLABLE & NON-REFUNDABLE ORDER</span>
                      </div>
                      <p className="text-[11px] text-amber-900/90 leading-relaxed pl-6">
                        Due to the bespoke, hygienic, and exclusive formulation of Chembros luxury fragrances, orders cannot be cancelled or refunded once confirmed. All sales are final.
                      </p>
                    </div>
                  </div>
                </div>

                {/* CTA Placement */}
                <button
                  type="submit"
                  disabled={loading || isMaxCartExceeded}
                  className="w-full py-4 px-6 bg-black hover:bg-neutral-800 text-white rounded-2xl text-xs font-semibold uppercase tracking-[0.2em] flex items-center justify-center gap-2.5 transition-all cursor-pointer shadow-lg active:scale-[0.99] disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Processing Order...</span>
                    </>
                  ) : (
                    <>
                      <Lock className="w-3.5 h-3.5" />
                      <span>
                        {hasPreOrderItem
                          ? `Pre-Book & Pay ₹${finalTotal.toLocaleString('en-IN')}`
                          : `Pay ₹${finalTotal.toLocaleString('en-IN')} & Confirm Order`}
                      </span>
                    </>
                  )}
                </button>

                <p className="text-[10px] text-center text-neutral-400 font-mono -mt-1">
                  By completing payment, you confirm that all sales are final with no return, cancellation, or refund option.
                </p>

                <div className="flex items-center justify-center gap-4 text-[10px] font-mono text-neutral-400 uppercase tracking-widest pt-2">
                  <span className="flex items-center gap-1">
                    <Truck className="w-3 h-3 text-neutral-500" /> Dispatched via {settings.default_courier || 'Blue Dart Express'}
                  </span>
                  <span>•</span>
                  <span>{settings.estimated_delivery_days || '2-4 Days Express'}</span>
                </div>
              </form>
            )}
          </div>

          {/* RIGHT COLUMN: Desktop & Tablet Bag Summary */}
          <div className="hidden lg:block lg:col-span-5 sticky top-28 bg-white border border-black/5 rounded-3xl p-6 sm:p-8 shadow-xs space-y-6">
            <div className="flex items-center justify-between pb-4 border-b border-black/5">
              <h3 className="font-['Cinzel',serif] text-base font-bold tracking-wider uppercase text-black">
                Bag Summary
              </h3>
              <span className="text-xs font-mono text-neutral-400">
                {items.reduce((s, i) => s + i.quantity, 0)} Items
              </span>
            </div>

            {/* Scrollable Items List */}
            <div className="divide-y divide-neutral-100 max-h-80 overflow-y-auto pr-1">
              {items.map(({ product, quantity }) => (
                <div key={product.id} className="py-3.5 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-13 h-15 bg-neutral-50 rounded-xl border border-black/5 p-1 flex items-center justify-center shrink-0">
                      <img
                        src={product.image_base64 || (bottleImg as any)?.src || bottleImg}
                        alt={product.name}
                        className="h-full object-contain"
                      />
                    </div>
                    <div className="min-w-0">
                      <h4 className="font-['Cinzel',serif] text-xs font-bold tracking-wide text-black uppercase truncate">
                        {product.name}
                      </h4>
                      <p className="text-[10px] text-neutral-400 uppercase font-mono">
                        {product.volume_ml ? `${product.volume_ml}ml` : 'Extrait'}
                      </p>

                      {/* Quantity Controls */}
                      <div className="flex items-center gap-2 mt-1.5">
                        <div className="inline-flex items-center border border-neutral-200 rounded-lg bg-neutral-50 overflow-hidden">
                          <button
                            type="button"
                            onClick={() => updateQuantity(product.id, quantity - 1)}
                            className="p-1 hover:bg-neutral-200 text-neutral-600 transition-colors cursor-pointer"
                            aria-label={`Decrease quantity of ${product.name}`}
                          >
                            <Minus className="w-2.5 h-2.5" />
                          </button>
                          <span className="px-2 text-xs font-mono font-semibold text-black min-w-[20px] text-center">
                            {quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateQuantity(product.id, quantity + 1)}
                            className="p-1 hover:bg-neutral-200 text-neutral-600 transition-colors cursor-pointer"
                            aria-label={`Increase quantity of ${product.name}`}
                          >
                            <Plus className="w-2.5 h-2.5" />
                          </button>
                        </div>

                        <button
                          type="button"
                          onClick={() => removeFromCart(product.id)}
                          className="p-1 text-neutral-400 hover:text-red-600 transition-colors cursor-pointer"
                          aria-label={`Remove ${product.name} from cart`}
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <span className="text-xs font-bold text-black font-mono block">
                      ₹{(product.price * quantity).toLocaleString('en-IN')}
                    </span>
                    {quantity > 1 && (
                      <span className="text-[10px] text-neutral-400 font-mono block">
                        ₹{product.price.toLocaleString('en-IN')} ea
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>

            {/* Apply Coupon Card (Swiggy / Zomato / Myntra style) */}
            {couponsEnabled && (
              <div className="pt-4 border-t border-black/5 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-1.5 text-[11px] font-mono font-semibold uppercase tracking-wider text-black">
                    <Tag className="w-3.5 h-3.5" />
                    <span>Apply Coupon</span>
                  </span>
                  {availableOffers.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setIsOffersModalOpen(true)}
                      className="text-[10px] font-mono uppercase tracking-wider text-emerald-700 hover:text-emerald-800 font-semibold cursor-pointer"
                    >
                      View Offers ({availableOffers.length})
                    </button>
                  )}
                </div>

                {appliedCoupon?.valid ? (
                  <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <BadgePercent className="w-4 h-4 text-emerald-700 shrink-0" />
                        <span className="font-mono text-xs font-bold uppercase tracking-wider text-emerald-900">
                          {appliedCoupon.code} Applied
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={handleRemoveCoupon}
                        className="text-[10px] font-mono uppercase tracking-wider text-rose-600 hover:text-rose-700 font-semibold cursor-pointer"
                      >
                        Remove
                      </button>
                    </div>
                    <p className="text-[11px] text-emerald-800 leading-relaxed">
                      {appliedCoupon.message}
                    </p>
                  </div>
                ) : (
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={couponInput}
                      onChange={(e) => {
                        setCouponInput(e.target.value.toUpperCase())
                        if (couponError) setCouponError(null)
                      }}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault()
                          handleApplyCoupon()
                        }
                      }}
                      placeholder="Enter coupon code"
                      className="flex-1 min-w-0 px-3.5 py-2.5 rounded-xl bg-neutral-50 border border-neutral-300 text-xs font-mono uppercase tracking-wider text-black focus:outline-none focus:ring-1 focus:ring-black focus:border-black"
                    />
                    <button
                      type="button"
                      disabled={couponLoading}
                      onClick={() => handleApplyCoupon()}
                      className="px-5 py-2.5 rounded-xl bg-black hover:bg-neutral-800 text-white text-[11px] font-mono uppercase tracking-wider font-semibold transition-colors cursor-pointer disabled:opacity-50 shrink-0 flex items-center gap-1.5"
                    >
                      {couponLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : 'Apply'}
                    </button>
                  </div>
                )}

                {couponError && (
                  <p className="text-[11px] text-rose-600 flex items-start gap-1.5 leading-snug">
                    <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                    <span>{couponError}</span>
                  </p>
                )}

                {couponNotice && (
                  <p className="text-[11px] text-amber-900 bg-amber-50 border border-amber-200 rounded-xl px-3 py-2 leading-snug">
                    {couponNotice}
                  </p>
                )}
              </div>
            )}

            {/* Calculations Breakdown */}
            <div className="space-y-2.5 pt-4 border-t border-black/5 text-xs text-neutral-600">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span className="font-mono text-black font-semibold">₹{subtotal.toLocaleString('en-IN')}</span>
              </div>
              {appliedCoupon?.valid && couponDiscount > 0 && (
                <div className="flex justify-between text-emerald-700 font-medium">
                  <span>Coupon Discount ({appliedCoupon.code})</span>
                  <span className="font-mono font-semibold">−₹{couponDiscount.toLocaleString('en-IN')}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span>Delivery (Standard)</span>
                <span className="font-medium text-emerald-700">
                  {finalShippingFee === 0 ? 'Complimentary Free' : `₹${finalShippingFee}`}
                </span>
              </div>
              <div className="flex justify-between">
                <span>CGST @ 9%</span>
                <span className="font-mono text-black">₹{cgst.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between">
                <span>SGST @ 9%</span>
                <span className="font-mono text-black">₹{sgst.toLocaleString('en-IN')}</span>
              </div>
              <p className="text-[11px] text-neutral-400 pt-0.5">
                All prices are inclusive of 18% GST (9% CGST + 9% SGST).
              </p>
              <div className="flex justify-between items-baseline text-base font-bold text-black pt-3 border-t border-black/5">
                <span>Total Due</span>
                <div className="flex items-baseline gap-2">
                  {appliedCoupon?.valid && couponDiscount > 0 && (
                    <span className="text-xs font-mono font-normal text-neutral-400 line-through">
                      ₹{(subtotal + finalShippingFee).toLocaleString('en-IN')}
                    </span>
                  )}
                  <span className="font-mono text-lg">₹{finalTotal.toLocaleString('en-IN')}</span>
                </div>
              </div>
            </div>
          </div>

        </div>
      </main>

      {/* Swiggy / Zomato / Myntra-style Available Offers Modal */}
      {isOffersModalOpen && (
        <div
          className="fixed inset-0 z-[130] flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/50 backdrop-blur-xs animate-in fade-in"
          onClick={() => setIsOffersModalOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white w-full sm:max-w-md rounded-t-3xl sm:rounded-3xl p-5 sm:p-6 border border-neutral-200 shadow-2xl space-y-5 max-h-[85vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between pb-3 border-b border-black/5">
              <div>
                <p className="text-[10px] font-mono uppercase tracking-[0.2em] text-neutral-400">
                  Offers &amp; Coupons
                </p>
                <h3 className="font-['Cinzel',serif] text-base font-bold uppercase tracking-wider text-black">
                  Apply Coupon
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsOffersModalOpen(false)}
                aria-label="Close offers"
                className="p-2 rounded-full text-neutral-400 hover:text-black hover:bg-neutral-100 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Manual Coupon Code Input */}
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={couponInput}
                  onChange={(e) => {
                    setCouponInput(e.target.value.toUpperCase())
                    if (couponError) setCouponError(null)
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault()
                      handleApplyCoupon()
                    }
                  }}
                  placeholder="Enter coupon code"
                  className="flex-1 min-w-0 px-3.5 py-2.5 rounded-xl bg-neutral-50 border border-neutral-300 text-xs font-mono uppercase tracking-wider text-black focus:outline-none focus:ring-1 focus:ring-black focus:border-black"
                />
                <button
                  type="button"
                  disabled={couponLoading}
                  onClick={() => handleApplyCoupon()}
                  className="px-5 py-2.5 rounded-xl bg-black hover:bg-neutral-800 text-white text-[11px] font-mono uppercase tracking-wider font-semibold cursor-pointer disabled:opacity-50 shrink-0"
                >
                  {couponLoading ? '...' : 'Apply'}
                </button>
              </div>
              {couponError && (
                <p className="text-[11px] text-rose-600 flex items-start gap-1.5 leading-snug">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                  <span>{couponError}</span>
                </p>
              )}
            </div>

            {/* Available Offer Cards */}
            {availableOffers.length > 0 && (
              <div className="space-y-3">
                <span className="text-[10px] font-mono uppercase tracking-widest text-neutral-400 block">
                  Available Offers
                </span>

                {availableOffers.map((offer) => {
                  const isApplied = appliedCoupon?.valid && appliedCoupon.code === offer.code
                  return (
                    <div
                      key={offer.code}
                      className={`p-4 rounded-2xl border space-y-3 ${
                        offer.eligible
                          ? 'bg-emerald-50/60 border-emerald-200'
                          : 'bg-[#FAF9F6] border-black/10'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="space-y-1">
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border border-dashed border-black/40 bg-white font-mono text-[11px] font-bold uppercase tracking-wider text-black">
                            <Tag className="w-3 h-3" />
                            {offer.code}
                          </span>
                          <h4 className="text-xs font-bold text-black pt-1">
                            {offer.title}
                          </h4>
                          <p className="text-[11px] text-neutral-600 leading-relaxed">
                            {offer.description}
                          </p>
                        </div>

                        {isApplied ? (
                          <span className="text-[10px] font-mono uppercase tracking-wider font-bold text-emerald-700 px-2.5 py-1 rounded-full bg-emerald-100 shrink-0">
                            Applied
                          </span>
                        ) : offer.eligible ? (
                          <button
                            type="button"
                            disabled={couponLoading}
                            onClick={() => handleApplyCoupon(offer.code)}
                            className="px-4 py-1.5 rounded-full bg-black text-white text-[10px] font-mono uppercase tracking-wider font-semibold hover:bg-neutral-800 cursor-pointer shrink-0"
                          >
                            Apply
                          </button>
                        ) : (
                          <span className="text-[10px] font-mono uppercase tracking-wider text-neutral-400 shrink-0">
                            Locked
                          </span>
                        )}
                      </div>

                      {/* Bottle Eligibility Grid */}
                      <div className="grid grid-cols-2 gap-1.5">
                        {offer.checklist.map((row) => (
                          <div
                            key={row.slug}
                            className={`px-2.5 py-1.5 rounded-lg text-[10px] font-mono flex items-center gap-1.5 border ${
                              row.in_cart
                                ? 'bg-white border-emerald-200 text-emerald-800 font-semibold'
                                : 'bg-white/60 border-neutral-200 text-neutral-500'
                            }`}
                          >
                            <span
                              className={`w-3.5 h-3.5 rounded-full flex items-center justify-center text-[9px] shrink-0 ${
                                row.in_cart
                                  ? 'bg-emerald-600 text-white'
                                  : 'border border-neutral-300'
                              }`}
                            >
                              {row.in_cart ? '✓' : ''}
                            </span>
                            <span className="truncate">
                              {offer.discount_type === 'percentage'
                                ? `${row.label} (${offer.required_volume_ml || 50}ml)`
                                : row.label}
                            </span>
                          </div>
                        ))}
                      </div>

                      <div className="flex items-center justify-between gap-2 pt-1 text-[11px]">
                        {offer.eligible ? (
                          <span className="text-emerald-800 font-semibold">
                            Save ₹{offer.potential_discount.toLocaleString('en-IN')} on this order!
                          </span>
                        ) : (
                          <>
                            <span className="text-neutral-600 leading-snug">
                              {offer.discount_type === 'percentage'
                                ? `Add any ${offer.required_volume_ml || 50}ml Molecule bottle to unlock ${offer.discount_percent || 10}% off.`
                                : `Add ${offer.missing_labels.join(', ')} to unlock.`}
                            </span>
                            <Link
                              to="/fragrances"
                              onClick={() => setIsOffersModalOpen(false)}
                              className="text-[10px] font-mono uppercase tracking-wider text-black underline font-semibold shrink-0"
                            >
                              Shop
                            </Link>
                          </>
                        )}
                      </div>
                    </div>
                  )
                })}
              </div>
            )}

            <p className="text-[10px] text-neutral-400 leading-relaxed pt-1 border-t border-black/5">
              One coupon per order. Percentage offers apply strictly to 50ml Molecule Series bottles (J, T, X &amp; R); bundle offers apply to 1 complete set of all 4 distinct bottles. Other items are billed at regular price.
            </p>
          </div>
        </div>
      )}

      {/* Cashfree Sandbox Simulator Modal */}
      {simulationModal && (
        <div className="fixed inset-0 z-[120] flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white rounded-3xl p-7 max-w-sm w-full border border-neutral-200 shadow-2xl text-center space-y-4">
            <div className="w-11 h-11 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto">
              <CreditCard className="w-5 h-5" />
            </div>

            <div>
              <p className="text-[10px] uppercase tracking-widest text-neutral-400 font-mono">SANDBOX GATEWAY</p>
              <h3 className="text-lg font-bold font-['Cinzel',serif] uppercase tracking-wide text-black mt-1">
                Authorize Payment
              </h3>
              <p className="text-xs text-neutral-500 mt-1 font-mono">
                Order Ref: #{simulationModal.orderNumber}
              </p>
            </div>

            <div className="p-3.5 bg-neutral-50 rounded-2xl border border-neutral-200 text-left space-y-1.5 text-xs">
              <div className="flex justify-between">
                <span className="text-neutral-500">Total:</span>
                <span className="font-bold font-mono text-black">₹{simulationModal.amount.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-neutral-500">Recipient:</span>
                <span className="text-neutral-700 truncate max-w-[170px] font-mono text-[11px]">{customerEmail}</span>
              </div>
            </div>

            <div className="flex gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setSimulationModal(null)}
                className="flex-1 py-3 px-4 rounded-xl border border-neutral-300 text-xs font-medium text-neutral-700 hover:bg-neutral-100 transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={loading}
                onClick={handleSimulatedPaymentSuccess}
                className="flex-1 py-3 px-4 rounded-xl bg-black text-white text-xs font-semibold uppercase tracking-wider hover:bg-neutral-800 transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
              >
                {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle2 className="w-4 h-4" />}
                <span>Authorize</span>
              </button>
            </div>
          </div>
        </div>
      )}

      <Footer />
    </div>
  )
}
