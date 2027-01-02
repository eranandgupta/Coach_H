'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { X, ShoppingCart, Trash2, CheckCircle, User, Phone, Mail, Target, FileText, MessageCircle, ArrowLeft, Tag, Loader2, Heart, Users, CreditCard, ChevronDown, Search , Dumbbell} from 'lucide-react';
import { getActiveSale } from '@/lib/pricing';
import { useCart } from '@/contexts/CartContext';
import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { loadCashfreeSdk, openCashfreeCheckout } from '@/lib/cashfreeCheckout';
import { TERMS_VERSION } from '@/lib/legal';
import GatewayPicker, { type Gateway } from '@/components/GatewayPicker';
import { usePayglocalOption } from '@/hooks/usePayglocalOption';

const COUNTRY_CODES = [
  { code: '+91', name: 'India', short: 'IN' },
  { code: '+1', name: 'United States', short: 'US' },
  { code: '+44', name: 'United Kingdom', short: 'GB' },
  { code: '+61', name: 'Australia', short: 'AU' },
  { code: '+1', name: 'Canada', short: 'CA' },
  { code: '+971', name: 'UAE', short: 'AE' },
  { code: '+966', name: 'Saudi Arabia', short: 'SA' },
  { code: '+65', name: 'Singapore', short: 'SG' },
  { code: '+60', name: 'Malaysia', short: 'MY' },
  { code: '+974', name: 'Qatar', short: 'QA' },
  { code: '+968', name: 'Oman', short: 'OM' },
  { code: '+973', name: 'Bahrain', short: 'BH' },
  { code: '+965', name: 'Kuwait', short: 'KW' },
  { code: '+49', name: 'Germany', short: 'DE' },
  { code: '+33', name: 'France', short: 'FR' },
  { code: '+39', name: 'Italy', short: 'IT' },
  { code: '+81', name: 'Japan', short: 'JP' },
  { code: '+82', name: 'South Korea', short: 'KR' },
  { code: '+86', name: 'China', short: 'CN' },
  { code: '+64', name: 'New Zealand', short: 'NZ' },
  { code: '+27', name: 'South Africa', short: 'ZA' },
  { code: '+234', name: 'Nigeria', short: 'NG' },
  { code: '+254', name: 'Kenya', short: 'KE' },
  { code: '+977', name: 'Nepal', short: 'NP' },
  { code: '+94', name: 'Sri Lanka', short: 'LK' },
  { code: '+880', name: 'Bangladesh', short: 'BD' },
  { code: '+92', name: 'Pakistan', short: 'PK' },
  { code: '+63', name: 'Philippines', short: 'PH' },
  { code: '+66', name: 'Thailand', short: 'TH' },
  { code: '+62', name: 'Indonesia', short: 'ID' },
  { code: '+84', name: 'Vietnam', short: 'VN' },
  { code: '+353', name: 'Ireland', short: 'IE' },
  { code: '+31', name: 'Netherlands', short: 'NL' },
  { code: '+46', name: 'Sweden', short: 'SE' },
  { code: '+41', name: 'Switzerland', short: 'CH' },
  { code: '+34', name: 'Spain', short: 'ES' },
  { code: '+351', name: 'Portugal', short: 'PT' },
  { code: '+48', name: 'Poland', short: 'PL' },
  { code: '+7', name: 'Russia', short: 'RU' },
  { code: '+90', name: 'Turkey', short: 'TR' },
  { code: '+55', name: 'Brazil', short: 'BR' },
  { code: '+52', name: 'Mexico', short: 'MX' },
  { code: '+20', name: 'Egypt', short: 'EG' },
  { code: '+852', name: 'Hong Kong', short: 'HK' },
  { code: '+47', name: 'Norway', short: 'NO' },
  { code: '+45', name: 'Denmark', short: 'DK' },
  { code: '+358', name: 'Finland', short: 'FI' },
  { code: '+43', name: 'Austria', short: 'AT' },
  { code: '+32', name: 'Belgium', short: 'BE' },
];

function CountryCodeSelector({ value, onChange, borderColor = 'brand-blue' }: { value: string; onChange: (code: string, short: string) => void; borderColor?: string }) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');
  const ref = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);

  const selected = COUNTRY_CODES.find(c => c.short === value) || COUNTRY_CODES[0];

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    if (open && searchRef.current) searchRef.current.focus();
  }, [open]);

  const filtered = search
    ? COUNTRY_CODES.filter(c =>
        c.name.toLowerCase().includes(search.toLowerCase()) ||
        c.code.includes(search) ||
        c.short.toLowerCase().includes(search.toLowerCase())
      )
    : COUNTRY_CODES;

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => { setOpen(!open); setSearch(''); }}
        className={`flex items-center gap-1.5 px-2.5 py-3 bg-brand-navy/50 border border-white/10 rounded-l-lg hover:border-white/20 transition-all h-full focus:outline-none focus:border-${borderColor}`}
      >
        <span className="inline-flex items-center justify-center min-w-[26px] h-[18px] px-1 rounded bg-white/[0.08] text-[11px] font-bold tracking-wide text-gray-300">{selected.short}</span>
        <span className="text-gray-300 text-sm">{selected.code}</span>
        <ChevronDown className={`w-3 h-3 text-gray-400 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -5 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -5 }}
            transition={{ duration: 0.15 }}
            className="absolute top-full left-0 mt-1 w-64 bg-brand-navy border border-white/15 rounded-xl shadow-2xl shadow-black/50 z-50 overflow-hidden"
          >
            <div className="p-2 border-b border-white/10">
              <div className="relative">
                <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-500" />
                <input
                  ref={searchRef}
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search country..."
                  className="w-full bg-white/5 border border-white/10 rounded-lg pl-8 pr-3 py-2 text-white text-sm focus:outline-none focus:border-brand-blue placeholder:text-gray-500"
                />
              </div>
            </div>
            <div className="max-h-52 overflow-y-auto scrollbar-hide">
              {filtered.map((country) => (
                <button
                  key={country.short}
                  type="button"
                  onClick={() => { onChange(country.code, country.short); setOpen(false); }}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 hover:bg-white/10 transition-colors text-left ${selected.short === country.short ? 'bg-brand-blue/15' : ''}`}
                >
                  <span className="inline-flex items-center justify-center min-w-[26px] h-[18px] px-1 rounded bg-white/[0.08] text-[11px] font-bold tracking-wide text-gray-300">{country.short}</span>
                  <span className="text-white text-sm flex-1">{country.name}</span>
                  <span className="text-gray-400 text-xs">{country.code}</span>
                </button>
              ))}
              {filtered.length === 0 && (
                <p className="text-gray-500 text-sm text-center py-4">No country found</p>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

type CheckoutStep = 'cart' | 'details' | 'payment' | 'success';

export default function CheckoutDrawer() {
  const sale = getActiveSale();
  const { cartItems, isCheckoutOpen, closeCheckout, removeFromCart, clearCart, getTotalPrice } = useCart();
  const [currentStep, setCurrentStep] = useState<CheckoutStep>('cart');
  const [formData, setFormData] = useState({
    name: '',
    whatsapp: '',
    countryCode: 'IN',
    email: '',
    goal: '',
    notes: '',
    acceptTerms: false,
    // Partner 2 details for couple plans
    partner2Name: '',
    partner2Whatsapp: '',
    partner2CountryCode: 'IN',
    partner2Email: '',
    partner2Goal: '',
  });
  const [errors, setErrors] = useState<any>({});
  const router = useRouter();

  // Promo code state
  const [promoCode, setPromoCode] = useState('');
  const [appliedPromo, setAppliedPromo] = useState<any>(null);
  const [promoError, setPromoError] = useState('');
  const [isValidatingPromo, setIsValidatingPromo] = useState(false);

  // Receipt state
  const [paymentReceipt, setPaymentReceipt] = useState<any>(null);
  const [isGeneratingReceipt, setIsGeneratingReceipt] = useState(false);

  // Check if current plan is a couple plan
  const isCouplePlan = cartItems[0]?.name?.toLowerCase().includes('couple');
  // Check if current plan is a home workout plan
  const isHomeWorkoutPlan = cartItems[0]?.name?.toLowerCase().includes('home workout');
  // Check if current plan is a 1:1 elite plan
  const isOneOnOnePlan = cartItems[0]?.name?.toLowerCase().includes('one-on-one elite');

  const validateForm = () => {
    const newErrors: any = {};

    // Partner 1 validation
    if (!formData.name.trim()) newErrors.name = 'Name is required';
    if (!formData.whatsapp.trim()) {
      newErrors.whatsapp = 'WhatsApp number is required';
    } else if (!/^\d{4,14}$/.test(formData.whatsapp.replace(/[\s-]/g, ''))) {
      newErrors.whatsapp = 'Please enter a valid phone number';
    }
    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'Please enter a valid email';
    }
    if (!formData.goal.trim()) newErrors.goal = 'Fitness goal is required';
    if (!formData.acceptTerms) newErrors.acceptTerms = 'You must accept the terms & conditions';

    // Partner 2 validation (only for couple plans)
    if (isCouplePlan) {
      if (!formData.partner2Name.trim()) newErrors.partner2Name = 'Partner 2 name is required';
      if (!formData.partner2Whatsapp.trim()) {
        newErrors.partner2Whatsapp = 'Partner 2 WhatsApp number is required';
      } else if (!/^\d{4,14}$/.test(formData.partner2Whatsapp.replace(/[\s-]/g, ''))) {
        newErrors.partner2Whatsapp = 'Please enter a valid phone number';
      }
      if (!formData.partner2Email.trim()) {
        newErrors.partner2Email = 'Partner 2 email is required';
      } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.partner2Email)) {
        newErrors.partner2Email = 'Please enter a valid email';
      }
      if (!formData.partner2Goal.trim()) newErrors.partner2Goal = 'Partner 2 fitness goal is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleProceedToDetails = () => {
    if (cartItems.length === 0) return;
    setCurrentStep('details');
  };

  const handleSubmitDetails = () => {
    if (validateForm()) {
      setCurrentStep('payment');
    }
  };

const handleApplyPromo = async () => {
    if (!promoCode.trim()) {
      setPromoError('Please enter a promo code');
      return;
    }

    setIsValidatingPromo(true);
    const token = localStorage.getItem('token');
    setPromoError('');

    try {
      const response = await fetch('/api/promo-codes/validate', {
        method: 'POST',
        // Signed-in clients can use codes made only for them.
        headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
        body: JSON.stringify({
          code: promoCode.toUpperCase().replace(/\s+/g, ''),
          cartTotal: getTotalPrice(),
          planName: cartItems[0]?.dbName || cartItems[0]?.name || null,
        }),
      });

      const data = await response.json();

      if (response.ok) {
        setAppliedPromo(data);
        setPromoError('');
      } else {
        setPromoError(data.error || 'Invalid promo code');
        setAppliedPromo(null);
      }
    } catch (error) {
      setPromoError('Failed to validate promo code');
      setAppliedPromo(null);
    } finally {
      setIsValidatingPromo(false);
    }
  };

  const handleRemovePromo = () => {
    setPromoCode('');
    setAppliedPromo(null);
    setPromoError('');
  };

  const getFinalTotal = () => {
    if (appliedPromo) {
      return appliedPromo.finalAmount;
    }
    return getTotalPrice();
  };

const [isProcessingPayment, setIsProcessingPayment] = useState(false);
  const [chosenGateway, setGateway] = useState<Gateway | null>(null);
  const payglocalAvailable = usePayglocalOption(isCheckoutOpen);
  // Foreign cards often fail on Cashfree, so clients abroad start on PayGlocal.
  const international = formData.countryCode !== 'IN';
  const gateway: Gateway = payglocalAvailable ? chosenGateway ?? (international ? 'payglocal' : 'cashfree') : 'cashfree';

  // Pressing Back from PayGlocal's page can restore this page with the button still spinning.
  useEffect(() => {
    const onShow = (e: PageTransitionEvent) => { if (e.persisted) setIsProcessingPayment(false); };
    window.addEventListener('pageshow', onShow);
    return () => window.removeEventListener('pageshow', onShow);
  }, []);

  // Preload Cashfree checkout so the popup opens instantly
  useEffect(() => {
    loadCashfreeSdk().catch(() => {});
  }, []);

  const handlePayment = async () => {
    const plan = cartItems[0];
    if (!plan) return;

    setIsProcessingPayment(true);
    const dialCode = COUNTRY_CODES.find(c => c.short === formData.countryCode)?.code || '+91';
    const partner2Phone = formData.partner2Whatsapp ? `${COUNTRY_CODES.find(c => c.short === formData.partner2CountryCode)?.code || '+91'} ${formData.partner2Whatsapp}` : '';
    const token = localStorage.getItem('token');

    try {
      const orderRes = await fetch('/api/payment/create-order', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          // PayGlocal leaves this page, so everything needed to activate the plan goes up front.
          ...(gateway === 'payglocal'
            ? {
                gateway,
                notes: formData.notes,
                partner2Name: formData.partner2Name,
                partner2Email: formData.partner2Email,
                partner2Whatsapp: partner2Phone,
                partner2Goal: formData.partner2Goal,
              }
            : {}),
          amount: getFinalTotal(),
          promoCode: appliedPromo?.promoCode?.code || null,
          planId: plan.id,
          planName: plan.name,
          name: formData.name,
          email: formData.email,
          phone: `${dialCode}${formData.whatsapp.replace(/[\s-]/g, '')}`,
          goal: formData.goal,
          termsAccepted: formData.acceptTerms,
          termsVersion: TERMS_VERSION,
        }),
      });

      if (!orderRes.ok) {
        const errData = await orderRes.json().catch(() => ({}));
        throw new Error(errData.error || 'Failed to create payment order');
      }

      const orderData = await orderRes.json();
      if (orderData.redirectUrl) {
        window.location.href = orderData.redirectUrl; // comes back to /payment/return
        return;
      }
      const result = await openCashfreeCheckout(orderData.paymentSessionId, orderData.mode);
      // In-app browsers can't show the popup; Cashfree sends them to /payment/return instead.
      if (result.redirect) return;

      // The popup closed — paid, failed or dismissed. Only the server knows which.
      try {
        setIsGeneratingReceipt(true);
        setCurrentStep('success');
        const verifyRes = await fetch('/api/payment/verify', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            orderId: orderData.orderId,
            planId: plan.id,
            name: formData.name,
            email: formData.email,
            whatsapp: `${dialCode} ${formData.whatsapp}`,
            goal: formData.goal,
            notes: formData.notes,
            partner2Name: formData.partner2Name,
            partner2Email: formData.partner2Email,
            partner2Whatsapp: partner2Phone,
            partner2Goal: formData.partner2Goal,
          }),
        });

        if (!verifyRes.ok) {
          const errData = await verifyRes.json().catch(() => ({}));
          if (errData.notPaid) {
            // Closed the popup or the payment failed — let them try again.
            setIsGeneratingReceipt(false);
            setCurrentStep('payment');
            setIsProcessingPayment(false);
            if (result.paymentDetails) alert(errData.error);
            return;
          }
          if (errData.pending) {
            // Bank hasn't confirmed yet; the webhook activates the plan once it does.
            setIsGeneratingReceipt(false);
            alert(`${errData.error}\n\nOrder ID: ${orderData.orderId}`);
            return;
          }
          throw new Error(errData.error || 'Verification failed');
        }

        const verifyData = await verifyRes.json();
        setPaymentReceipt(verifyData.receipt || null);
        setIsGeneratingReceipt(false);

        if (appliedPromo) {
          try {
            await fetch('/api/promo-codes/apply', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ code: appliedPromo.promoCode.code }),
            });
          } catch (_) {}
        }
      } catch (error: any) {
        setIsGeneratingReceipt(false);
        alert(`Payment verification failed: ${error.message}\n\nPlease contact support with Order ID: ${orderData.orderId}`);
      }
      setIsProcessingPayment(false);
    } catch (error: any) {
      console.error('Payment error:', error);
      alert(error?.message || 'Failed to initiate payment. Please try again.');
      setIsProcessingPayment(false);
    }
  };

  const handleClose = () => {
    closeCheckout();
    setCurrentStep('cart');
    setFormData({ name: '', whatsapp: '', countryCode: 'IN', email: '', goal: '', notes: '', acceptTerms: false, partner2Name: '', partner2Whatsapp: '', partner2CountryCode: 'IN', partner2Email: '', partner2Goal: '' });
    setErrors({});
    setPromoCode('');
    setAppliedPromo(null);
    setPromoError('');
    setPaymentReceipt(null);
    setIsGeneratingReceipt(false);
  };

  const handleBack = () => {
    if (currentStep === 'details') setCurrentStep('cart');
    else if (currentStep === 'payment') setCurrentStep('details');
  };

  return (
    <AnimatePresence>
      {isCheckoutOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 z-50"
            onClick={handleClose}
          />

          {/* Drawer */}
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed right-0 top-0 h-full w-full md:w-[550px] bg-gradient-to-br from-brand-navy-light to-brand-navy-dark border-l border-white/10 z-50 flex flex-col shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="bg-brand-navy/90 border-b border-white/10 p-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  {currentStep !== 'cart' && currentStep !== 'success' && (
                    <button onClick={handleBack} className="text-gray-400 hover:text-white transition-colors mr-2">
                      <ArrowLeft size={24} />
                    </button>
                  )}
                  {currentStep === 'cart' && <ShoppingCart className="w-6 h-6 text-brand-blue" />}
                  {currentStep === 'details' && (isCouplePlan ? <Heart className="w-6 h-6 text-pink-400" /> : <User className="w-6 h-6 text-brand-blue" />)}
                  {currentStep === 'payment' && <CreditCard className="w-6 h-6 text-brand-blue" />}
                  {currentStep === 'success' && <CheckCircle className="w-6 h-6 text-green-400" />}
                  <h2 className="text-2xl font-bold text-white">
                    {currentStep === 'cart' && 'Your Cart'}
                    {currentStep === 'details' && (isCouplePlan ? 'Couple Details' : 'Your Details')}
                    {currentStep === 'payment' && 'Payment'}
                    {currentStep === 'success' && 'Success!'}
                  </h2>
                </div>
                <button onClick={handleClose} className="text-gray-400 hover:text-white transition-colors">
                  <X size={24} />
                </button>
              </div>
            </div>

            {/* Content */}
            <div className="flex-1 overflow-y-auto p-6">
              {/* STEP 1: CART */}
              {currentStep === 'cart' && (
                <>
                  {cartItems.length === 0 ? (
                    <div className="text-center py-12">
                      <ShoppingCart className="w-16 h-16 text-gray-600 mx-auto mb-4" />
                      <p className="text-gray-400 text-lg mb-2">Your cart is empty</p>
                      <p className="text-gray-500 text-sm">Add a subscription plan to get started</p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {cartItems.map((item) => (
                        <motion.div
                          key={item.id}
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          className="glass-card-subtle p-5"
                        >
                          <div className="flex items-start justify-between mb-3">
                            <div className="flex-1">
                              <h3 className="text-xl font-bold text-white mb-1">{item.name}</h3>
                              <p className="text-brand-blue text-sm">{item.duration}</p>
                            </div>
                            <button
                              onClick={() => removeFromCart(item.id)}
                              className="text-red-400 hover:text-red-300 transition-colors ml-4"
                            >
                              <Trash2 size={20} />
                            </button>
                          </div>

                          <div className="space-y-2 mb-4">
                            {item.features.slice(0, 3).map((feature, idx) => (
                              <div key={idx} className="flex items-center gap-2 text-gray-400 text-sm">
                                <CheckCircle className="w-4 h-4 text-green-400 flex-shrink-0" />
                                <span>{feature}</span>
                              </div>
                            ))}
                          </div>

                          <div className="flex items-center justify-between pt-3 border-t border-white/10">
                            <span className="text-gray-400">Price</span>
                            <span className="text-2xl font-bold text-white">₹{item.price.toLocaleString()}</span>
                          </div>
                        </motion.div>
                      ))}

                      {sale?.noCoupons && (
                        <div className="mt-6 border-t border-white/10 pt-6 text-sm leading-relaxed text-gray-300">
                          <p>The sale price is already applied. Only codes your coach has allowed during sales can be added to it.</p>
                          {sale.loyalty && (
                            <p className="mt-2">
                              Bought a plan before 20 December?{' '}
                              <a href="/dashboard" className="font-semibold text-brand-gold underline underline-offset-4">
                                Renew or upgrade from your dashboard
                              </a>{' '}
                              to get your extra loyalty discount.
                            </p>
                          )}
                        </div>
                      )}

                      {/* Promo Code Section */}
                      <div className="mt-6 pt-6 border-t border-white/10">
                        <div className="flex items-center gap-2 mb-3">
                          <Tag className="w-5 h-5 text-brand-gold" />
                          <h3 className="text-white font-semibold">Have a Promo Code?</h3>
                        </div>

                        {!appliedPromo ? (
                          <div className="space-y-3">
                            <div className="flex gap-2">
                              <input
                                type="text"
                                value={promoCode}
                                onChange={(e) => {
                                  setPromoCode(e.target.value.toUpperCase());
                                  setPromoError('');
                                }}
                                onKeyPress={(e) => e.key === 'Enter' && handleApplyPromo()}
                                placeholder="Enter code"
                                className="flex-1 bg-brand-navy/50 border border-white/10 rounded-lg px-4 py-3 text-white uppercase focus:outline-none focus:border-brand-gold"
                                disabled={isValidatingPromo}
                              />
                              <button
                                onClick={handleApplyPromo}
                                disabled={isValidatingPromo || !promoCode.trim()}
                                className="px-6 py-3 bg-gradient-to-r from-brand-gold to-yellow-600 text-brand-navy font-semibold rounded-lg hover:shadow-lg hover:shadow-brand-gold/30 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                              >
                                {isValidatingPromo ? (
                                  <>
                                    <Loader2 className="w-4 h-4 animate-spin" />
                                    Applying...
                                  </>
                                ) : (
                                  'Apply'
                                )}
                              </button>
                            </div>
                            {promoError && (
                              <p className="text-red-400 text-sm flex items-center gap-2">
                                <X className="w-4 h-4" />
                                {promoError}
                              </p>
                            )}
                          </div>
                        ) : (
                          <div className="bg-green-500/10 border border-green-500/30 rounded-lg p-4">
                            <div className="flex items-start justify-between">
                              <div className="flex-1">
                                <div className="flex items-center gap-2 mb-1">
                                  <CheckCircle className="w-5 h-5 text-green-400" />
                                  <span className="text-green-400 font-semibold">{appliedPromo.promoCode.code}</span>
                                </div>
                                {appliedPromo.promoCode.description && (
                                  <p className="text-gray-400 text-sm ml-7">{appliedPromo.promoCode.description}</p>
                                )}
                                <p className="text-green-400 text-sm mt-2 ml-7">
                                  You saved ₹{appliedPromo.discountAmount.toLocaleString()}!
                                </p>
                              </div>
                              <button
                                onClick={handleRemovePromo}
                                className="text-gray-400 hover:text-red-400 transition-colors"
                              >
                                <X size={20} />
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </>
              )}

              {/* STEP 2: DETAILS FORM */}
              {currentStep === 'details' && (
                <div className="space-y-5">
                  {isCouplePlan ? (
                    <div className="bg-pink-500/10 border border-pink-500/30 rounded-lg p-4 mb-4">
                      <div className="flex items-center gap-2">
                        <Heart className="w-5 h-5 text-pink-400" />
                        <span className="text-pink-400 font-semibold">Couple Plan</span>
                      </div>
                      <p className="text-gray-300 text-sm mt-2">Please provide details for both partners</p>
                    </div>
                  ) : (
                    <p className="text-gray-300 text-sm mb-6">Please provide your details to continue</p>
                  )}

                  {/* Partner 1 Section */}
                  {isCouplePlan && (
                    <div className="flex items-center gap-2 mb-2 mt-4">
                      <User className="w-5 h-5 text-pink-400" />
                      <h3 className="text-pink-400 font-semibold">Partner 1</h3>
                    </div>
                  )}

                  {/* Name */}
                  <div>
                    <label className="block text-gray-300 text-sm font-medium mb-2">
                      <User className="w-4 h-4 inline mr-2" />
                      Full Name *
                    </label>
                    <input
                      type="text"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      className="w-full bg-brand-navy/50 border border-white/10 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-brand-blue"
                      placeholder="Enter full name"
                    />
                    {errors.name && <p className="text-red-400 text-xs mt-1">{errors.name}</p>}
                  </div>

                  {/* WhatsApp */}
                  <div>
                    <label className="block text-gray-300 text-sm font-medium mb-2">
                      <Phone className="w-4 h-4 inline mr-2" />
                      WhatsApp Number *
                    </label>
                    <div className="flex">
                      <CountryCodeSelector
                        value={formData.countryCode}
                        onChange={(_code, short) => setFormData({ ...formData, countryCode: short })}
                      />
                      <input
                        type="tel"
                        value={formData.whatsapp}
                        onChange={(e) => setFormData({ ...formData, whatsapp: e.target.value.replace(/[^\d\s-]/g, '') })}
                        maxLength={14}
                        className="flex-1 bg-brand-navy/50 border border-white/10 border-l-0 rounded-r-lg px-4 py-3 text-white focus:outline-none focus:border-brand-blue"
                        placeholder="Phone number"
                      />
                    </div>
                    {errors.whatsapp && <p className="text-red-400 text-xs mt-1">{errors.whatsapp}</p>}
                  </div>

                  {/* Email */}
                  <div>
                    <label className="block text-gray-300 text-sm font-medium mb-2">
                      <Mail className="w-4 h-4 inline mr-2" />
                      Email Address *
                    </label>
                    <input
                      type="email"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      className="w-full bg-brand-navy/50 border border-white/10 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-brand-blue"
                      placeholder="your@email.com"
                    />
                    {errors.email && <p className="text-red-400 text-xs mt-1">{errors.email}</p>}
                  </div>

                  {/* Goal */}
                  <div>
                    <label className="block text-gray-300 text-sm font-medium mb-2">
                      <Target className="w-4 h-4 inline mr-2" />
                      Fitness Goal *
                    </label>
                    <select
                      value={formData.goal}
                      onChange={(e) => setFormData({ ...formData, goal: e.target.value })}
                      className="w-full bg-brand-navy/50 border border-white/10 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-brand-blue"
                    >
                      <option value="">Select your goal</option>
                      <option value="weight-loss">Weight Loss</option>
                      <option value="muscle-gain">Muscle Gain</option>
                      <option value="strength">Build Strength</option>
                      <option value="endurance">Increase Endurance</option>
                      <option value="general-fitness">General Fitness</option>
                      <option value="body-transformation">Body Transformation</option>
                    </select>
                    {errors.goal && <p className="text-red-400 text-xs mt-1">{errors.goal}</p>}
                  </div>

                  {/* Partner 2 Section - Only for couple plans */}
                  {isCouplePlan && (
                    <>
                      <div className="border-t border-white/10 my-6"></div>
                      <div className="flex items-center gap-2 mb-2">
                        <Users className="w-5 h-5 text-pink-400" />
                        <h3 className="text-pink-400 font-semibold">Partner 2</h3>
                      </div>

                      {/* Partner 2 Name */}
                      <div>
                        <label className="block text-gray-300 text-sm font-medium mb-2">
                          <User className="w-4 h-4 inline mr-2" />
                          Full Name *
                        </label>
                        <input
                          type="text"
                          value={formData.partner2Name}
                          onChange={(e) => setFormData({ ...formData, partner2Name: e.target.value })}
                          className="w-full bg-brand-navy/50 border border-white/10 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-pink-400"
                          placeholder="Enter partner's full name"
                        />
                        {errors.partner2Name && <p className="text-red-400 text-xs mt-1">{errors.partner2Name}</p>}
                      </div>

                      {/* Partner 2 WhatsApp */}
                      <div>
                        <label className="block text-gray-300 text-sm font-medium mb-2">
                          <Phone className="w-4 h-4 inline mr-2" />
                          WhatsApp Number *
                        </label>
                        <div className="flex">
                          <CountryCodeSelector
                            value={formData.partner2CountryCode}
                            onChange={(_code, short) => setFormData({ ...formData, partner2CountryCode: short })}
                            borderColor="pink-400"
                          />
                          <input
                            type="tel"
                            value={formData.partner2Whatsapp}
                            onChange={(e) => setFormData({ ...formData, partner2Whatsapp: e.target.value.replace(/[^\d\s-]/g, '') })}
                            maxLength={14}
                            className="flex-1 bg-brand-navy/50 border border-white/10 border-l-0 rounded-r-lg px-4 py-3 text-white focus:outline-none focus:border-pink-400"
                            placeholder="Phone number"
                          />
                        </div>
                        {errors.partner2Whatsapp && <p className="text-red-400 text-xs mt-1">{errors.partner2Whatsapp}</p>}
                      </div>

                      {/* Partner 2 Email */}
                      <div>
                        <label className="block text-gray-300 text-sm font-medium mb-2">
                          <Mail className="w-4 h-4 inline mr-2" />
                          Email Address *
                        </label>
                        <input
                          type="email"
                          value={formData.partner2Email}
                          onChange={(e) => setFormData({ ...formData, partner2Email: e.target.value })}
                          className="w-full bg-brand-navy/50 border border-white/10 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-pink-400"
                          placeholder="partner@email.com"
                        />
                        {errors.partner2Email && <p className="text-red-400 text-xs mt-1">{errors.partner2Email}</p>}
                      </div>

                      {/* Partner 2 Goal */}
                      <div>
                        <label className="block text-gray-300 text-sm font-medium mb-2">
                          <Target className="w-4 h-4 inline mr-2" />
                          Fitness Goal *
                        </label>
                        <select
                          value={formData.partner2Goal}
                          onChange={(e) => setFormData({ ...formData, partner2Goal: e.target.value })}
                          className="w-full bg-brand-navy/50 border border-white/10 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-pink-400"
                        >
                          <option value="">Select partner's goal</option>
                          <option value="weight-loss">Weight Loss</option>
                          <option value="muscle-gain">Muscle Gain</option>
                          <option value="strength">Build Strength</option>
                          <option value="endurance">Increase Endurance</option>
                          <option value="general-fitness">General Fitness</option>
                          <option value="body-transformation">Body Transformation</option>
                        </select>
                        {errors.partner2Goal && <p className="text-red-400 text-xs mt-1">{errors.partner2Goal}</p>}
                      </div>
                    </>
                  )}

                  {/* Notes */}
                  <div className={isCouplePlan ? 'mt-6 pt-6 border-t border-white/10' : ''}>
                    <label className="block text-gray-300 text-sm font-medium mb-2">
                      <FileText className="w-4 h-4 inline mr-2" />
                      Additional Notes (Optional)
                    </label>
                    <textarea
                      value={formData.notes}
                      onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                      className="w-full bg-brand-navy/50 border border-white/10 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-brand-blue"
                      rows={3}
                      placeholder={isCouplePlan ? "Any special requirements or medical conditions for either partner..." : "Any special requirements or medical conditions..."}
                    />
                  </div>

                  {/* 1:1 Training Terms — shown only for elite plans */}
                  {isOneOnOnePlan && (
                    <div className="mt-4">
                      <details className="group">
                        <summary className="flex items-center justify-center gap-2 cursor-pointer text-violet-400 hover:text-violet-300 transition-colors text-sm font-medium">
                          <span>1:1 Training Terms &amp; Conditions</span>
                          <svg className="w-3.5 h-3.5 transition-transform group-open:rotate-180" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>
                        </summary>
                        <div className="mt-3 p-4 rounded-xl border border-violet-500/20 bg-violet-500/5 text-gray-300 text-xs space-y-2.5 leading-relaxed">
                          <p>• Each session is 60 minutes, held online at a fixed time agreed with your trainer.</p>
                          <p>• All sessions must be used within the plan validity — 30 days for 12 and 24 sessions, 3 months for 36 and 72 sessions. Unused sessions expire; renewing while your plan is still running carries them into the new plan.</p>
                          <p>• Reschedule at least 24 hours in advance. A session missed or cancelled with less notice counts as completed.</p>
                          <p>• If you join late, the session still ends at the scheduled time.</p>
                          <p>• Sessions missed because of trainer unavailability or any issue on our side are rescheduled or credited one-for-one.</p>
                          <p>• The plan starts on payment and is non-refundable once activated, except as set out in our <a href="/refund-policy" target="_blank" rel="noopener noreferrer" className="underline">Refund Policy</a>.</p>
                        </div>
                      </details>
                    </div>
                  )}

                  {/* Terms & Conditions Checkbox */}
                  <div className="mt-4">
                    <label className="flex items-start gap-3 cursor-pointer group">
                      <input
                        type="checkbox"
                        checked={formData.acceptTerms}
                        onChange={(e) => setFormData({ ...formData, acceptTerms: e.target.checked })}
                        className="mt-1 w-4 h-4 rounded border-white/20 bg-brand-navy/50 text-brand-blue focus:ring-brand-blue focus:ring-offset-0 cursor-pointer accent-brand-blue"
                      />
                      <span className="text-gray-300 text-sm leading-relaxed">
                        I agree to the{' '}
                        <a href="/terms-of-service" target="_blank" rel="noopener noreferrer" className="text-brand-blue hover:underline">Terms of Service</a>,{' '}
                        <a href="/refund-policy" target="_blank" rel="noopener noreferrer" className="text-brand-blue hover:underline">Refund Policy</a> and{' '}
                        <a href="/cancellation-policy" target="_blank" rel="noopener noreferrer" className="text-brand-blue hover:underline">Cancellation Policy</a>.
                        {' '}I understand my plan starts as soon as payment is confirmed and is non-refundable once activated
                        {isOneOnOnePlan ? ', and that unused 1:1 sessions expire at the end of the plan validity' : ''}.
                      </span>
                    </label>
                    {errors.acceptTerms && <p className="text-red-400 text-xs mt-1 ml-7">{errors.acceptTerms}</p>}
                  </div>
                </div>
              )}

              {/* STEP 3: PAYMENT */}
              {currentStep === 'payment' && (
                <div className="space-y-6">
                  <div className="bg-green-500/10 border border-green-500/30 rounded-lg p-4">
                    <CheckCircle className="w-6 h-6 text-green-400 inline mr-2" />
                    <span className="text-green-400 font-semibold">Details Confirmed</span>
                    <p className="text-gray-300 text-sm mt-2">
                      Your coach will create a personalized plan once payment is complete.
                    </p>
                  </div>

                  {/* Order Summary */}
                  <div className="glass-card-subtle p-5">
                    <h3 className="text-white font-semibold mb-4">Order Summary</h3>
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-gray-400 text-sm">Plan</span>
                        <span className="text-white text-sm font-medium">{cartItems[0]?.name}</span>
                      </div>
                      {appliedPromo && (
                        <>
                          <div className="flex items-center justify-between">
                            <span className="text-gray-400 text-sm">Original Price</span>
                            <span className="text-gray-400 text-sm line-through">₹{getTotalPrice().toLocaleString()}</span>
                          </div>
                          <div className="flex items-center justify-between">
                            <span className="text-green-400 text-sm">Discount ({appliedPromo.promoCode.code})</span>
                            <span className="text-green-400 text-sm">-₹{appliedPromo.discountAmount.toLocaleString()}</span>
                          </div>
                        </>
                      )}
                      <div className="pt-3 border-t border-white/10 flex items-center justify-between">
                        <span className="text-gray-300 font-semibold">Total Payable</span>
                        <span className="text-2xl font-bold text-white">₹{getFinalTotal().toLocaleString()}</span>
                      </div>
                    </div>
                  </div>

                  {payglocalAvailable && (
                    <GatewayPicker international={international} value={gateway} onChange={setGateway} disabled={isProcessingPayment} />
                  )}

                  {/* Payment Methods Info */}
                  {gateway === 'cashfree' && (
                  <div className="bg-brand-blue/10 border border-brand-blue/30 rounded-xl p-5">
                    <h4 className="text-white font-semibold mb-3">Secure Payment via Cashfree</h4>
                    <div className="grid grid-cols-2 gap-2 mb-4">
                      {['UPI / QR Code', 'Credit / Debit Card', 'Net Banking', 'Wallets'].map((method) => (
                        <div key={method} className="bg-white/5 rounded-lg px-3 py-2 text-center">
                          <span className="text-gray-300 text-xs">{method}</span>
                        </div>
                      ))}
                    </div>
                    <p className="text-gray-400 text-xs">
                      Your payment is secured by Cashfree Payments with 256-bit SSL encryption. Your account will be activated instantly after payment.
                    </p>
                  </div>
                  )}

                  {/* Need Help */}
                  <div className="text-center">
                    <p className="text-gray-500 text-sm mb-2">Having trouble? Contact us on WhatsApp</p>
                    <a
                      href="https://wa.me/917303484648"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 bg-green-500/10 text-green-400 border border-green-500/20 px-4 py-2 rounded-lg hover:bg-green-500/20 transition-all text-sm"
                    >
                      <MessageCircle className="w-4 h-4" />
                      WhatsApp Support
                    </a>
                  </div>
                </div>
              )}

              {/* STEP 4: SUCCESS + RECEIPT */}
              {currentStep === 'success' && (
                <div className="py-6">
                  <motion.div
                    initial={{ scale: 0.8, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ type: 'spring', duration: 0.5 }}
                    className="text-center mb-6"
                  >
                    <CheckCircle className="w-16 h-16 text-green-400 mx-auto mb-3" />
                    <h2 className="text-2xl font-bold text-white">Payment Successful!</h2>
                    <p className="text-gray-400 text-sm mt-1">Your subscription is now active.</p>
                  </motion.div>

                  {/* Receipt generating loader */}
                  {isGeneratingReceipt && (
                    <div className="flex flex-col items-center justify-center gap-3 py-6 mb-5 bg-white/5 border border-white/10 rounded-xl">
                      <Loader2 className="w-8 h-8 text-brand-blue animate-spin" />
                      <p className="text-gray-300 text-sm">Generating your receipt...</p>
                      <p className="text-gray-500 text-xs">Please do not refresh the page</p>
                    </div>
                  )}

                  {/* Receipt */}
                  {!isGeneratingReceipt && paymentReceipt && (
                    <div id="payment-receipt" className="bg-white/5 border border-white/10 rounded-xl p-5 mb-5 text-left">
                      <div className="flex items-center justify-between mb-4">
                        <div>
                          <h3 className="text-white font-bold text-lg">Payment Receipt</h3>
                          <p className="text-gray-500 text-xs">{new Date(paymentReceipt.startDate).toLocaleString('en-IN')}</p>
                        </div>
                        <button
                          onClick={() => window.print()}
                          className="flex items-center gap-1.5 bg-white/10 hover:bg-white/20 text-gray-300 text-xs px-3 py-1.5 rounded-lg transition-all"
                        >
                          <FileText className="w-3.5 h-3.5" />
                          Print
                        </button>
                      </div>

                      <div className="space-y-2.5 text-sm">
                        <div className="flex justify-between">
                          <span className="text-gray-400">Receipt No.</span>
                          <span className="text-white font-mono text-xs">{paymentReceipt.paymentId}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-400">Order ID</span>
                          <span className="text-white font-mono text-xs">{paymentReceipt.orderId}</span>
                        </div>
                        <div className="border-t border-white/10 pt-2.5">
                          <div className="flex justify-between">
                            <span className="text-gray-400">Plan</span>
                            <span className="text-white font-medium">{paymentReceipt.planName}</span>
                          </div>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-400">Name</span>
                          <span className="text-white">{paymentReceipt.customerName}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-400">Email</span>
                          <span className="text-white text-xs">{paymentReceipt.customerEmail}</span>
                        </div>
                        {paymentReceipt.goal && (
                          <div className="flex justify-between">
                            <span className="text-gray-400">Goal</span>
                            <span className="text-white capitalize">{paymentReceipt.goal.replace(/-/g, ' ')}</span>
                          </div>
                        )}
                        <div className="flex justify-between">
                          <span className="text-gray-400">Valid Till</span>
                          <span className="text-white">{new Date(paymentReceipt.endDate).toLocaleDateString('en-IN')}</span>
                        </div>
                        <div className="border-t border-white/10 pt-2.5 flex justify-between items-center">
                          <span className="text-gray-300 font-semibold">Amount Paid</span>
                          <span className="text-green-400 text-xl font-bold">₹{paymentReceipt.paidAmount?.toLocaleString()}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-400">Payment Method</span>
                          <span className="text-white">Cashfree</span>
                        </div>
                      </div>
                    </div>
                  )}

                  <div className="bg-green-500/10 border border-green-500/30 rounded-lg p-4 text-left mb-4">
                    <p className="text-gray-300 text-sm font-semibold text-white mb-2">What's Next:</p>
                    <ul className="space-y-1.5 text-sm text-gray-300">
                      <li>• Check your email for login credentials</li>
                      <li>• Your coach will review your details</li>
                      <li>• Personalized plan will be created within 24hrs</li>
                      <li>• You'll get access to your dashboard</li>
                    </ul>
                  </div>
                  <p className="text-center text-brand-blue font-semibold text-sm inline-flex items-center justify-center gap-1.5 w-full"><Dumbbell className="w-4 h-4" aria-hidden /> All the best for your fitness journey!</p>
                  <button
                    onClick={() => {
                      clearCart();
                      closeCheckout();
                      setCurrentStep('cart');
                      setFormData({ name: '', whatsapp: '', countryCode: 'IN', email: '', goal: '', notes: '', acceptTerms: false, partner2Name: '', partner2Whatsapp: '', partner2CountryCode: 'IN', partner2Email: '', partner2Goal: '' });
                      setPaymentReceipt(null);
                      router.push('/');
                    }}
                    className="mt-4 w-full bg-brand-blue hover:bg-brand-blue/90 text-white font-semibold py-3 rounded-xl transition-all"
                  >
                    Go to Home
                  </button>
                </div>
              )}
            </div>

            {/* Footer Buttons */}
            {currentStep !== 'success' && (
              <div className="bg-brand-navy/90 border-t border-white/10 p-6">
                {currentStep === 'cart' && cartItems.length > 0 && (
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-lg">
                        <span className="text-gray-300">Subtotal</span>
                        <span className="text-xl font-semibold text-white">₹{getTotalPrice().toLocaleString()}</span>
                      </div>

                      {appliedPromo && (
                        <div className="flex items-center justify-between text-lg">
                          <span className="text-green-400">Discount ({appliedPromo.promoCode.code})</span>
                          <span className="text-xl font-semibold text-green-400">-₹{appliedPromo.discountAmount.toLocaleString()}</span>
                        </div>
                      )}

                      <div className="pt-3 border-t border-white/10">
                        <div className="flex items-center justify-between text-lg mb-4">
                          <span className="text-gray-300 font-semibold">Total Amount</span>
                          <span className="text-3xl font-bold text-white">₹{getFinalTotal().toLocaleString()}</span>
                        </div>
                      </div>
                    </div>

                    <button
                      onClick={handleProceedToDetails}
                      className="w-full bg-gradient-to-r from-brand-blue to-brand-blue-dark text-white font-bold py-4 rounded-xl hover:shadow-[0_0_30px_rgba(23,95,255,0.4)] transition-all duration-300"
                    >
                      Proceed to Checkout
                    </button>
                  </div>
                )}

                {currentStep === 'details' && (
                  <button
                    onClick={handleSubmitDetails}
                    className="w-full bg-gradient-to-r from-brand-blue to-brand-blue-dark text-white font-bold py-4 rounded-xl hover:shadow-[0_0_30px_rgba(23,95,255,0.4)] transition-all duration-300"
                  >
                    Continue to Payment
                  </button>
                )}

                {currentStep === 'payment' && (
                  <button
                    onClick={handlePayment}
                    disabled={isProcessingPayment}
                    className="w-full bg-gradient-to-r from-brand-blue to-brand-blue-dark text-white font-bold py-4 rounded-xl hover:shadow-[0_0_30px_rgba(23,95,255,0.4)] transition-all duration-300 disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                  >
                    {isProcessingPayment ? (
                      <>
                        <Loader2 className="w-5 h-5 animate-spin" />
                        Preparing Payment...
                      </>
                    ) : (
                      <>Pay ₹{getFinalTotal().toLocaleString()} Securely</>
                    )}
                  </button>
                )}
              </div>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
