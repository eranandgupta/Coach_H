'use client';

import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Check, Loader2, RefreshCw, ShieldCheck } from 'lucide-react';
import { loadCashfreeSdk, openCashfreeCheckout } from '@/lib/cashfreeCheckout';
import { TERMS_VERSION } from '@/lib/legal';
import GatewayPicker, { isInternationalPhone, type Gateway } from '@/components/GatewayPicker';
import { usePayglocalOption } from '@/hooks/usePayglocalOption';
import { applyPercent, formatINR, getSalePercent } from '@/lib/pricing';
import { useLoyaltyPrices } from '@/hooks/useLoyaltyPrices';

interface RenewUser {
  name?: string;
  email?: string;
  phone?: string;
}

interface PlanOption {
  id: number;
  name: string;
  price: number | string;
  duration: number;
}

interface RenewModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: RenewUser | null;
  /** Called after a successful renewal so the dashboard can refresh. */
  onRenewed: () => void;
}

export default function RenewModal({ isOpen, onClose, user, onRenewed }: RenewModalProps) {
  const [plans, setPlans] = useState<PlanOption[]>([]);
  const [loadingPlans, setLoadingPlans] = useState(false);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [processing, setProcessing] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState('');
  const [promoInput, setPromoInput] = useState('');
  const [promo, setPromo] = useState<{ code: string; discount: number; total: number } | null>(null);
  const [promoError, setPromoError] = useState('');
  const [checkingPromo, setCheckingPromo] = useState(false);
  const loyaltyPrices = useLoyaltyPrices(isOpen);
  const [chosenGateway, setGateway] = useState<Gateway | null>(null);
  const payglocalAvailable = usePayglocalOption(isOpen);
  // Foreign cards often fail on Cashfree, so clients abroad start on PayGlocal.
  const international = isInternationalPhone(user?.phone);
  const gateway: Gateway = payglocalAvailable ? chosenGateway ?? (international ? 'payglocal' : 'cashfree') : 'cashfree';

  // Pressing Back from PayGlocal's page can restore this page with the button still spinning.
  useEffect(() => {
    const onShow = (e: PageTransitionEvent) => { if (e.persisted) setProcessing(false); };
    window.addEventListener('pageshow', onShow);
    return () => window.removeEventListener('pageshow', onShow);
  }, []);

  // Preload Cashfree checkout so the popup opens instantly.
  useEffect(() => {
    loadCashfreeSdk().catch(() => {});
  }, []);

  // Fetch active plans when the modal opens; reset transient state.
  useEffect(() => {
    if (!isOpen) return;
    setDone(false);
    setError('');
    setSelectedId(null);
    setPromoInput('');
    setPromo(null);
    setPromoError('');
    setLoadingPlans(true);
    fetch('/api/plans')
      .then((r) => r.json())
      .then((data) => setPlans(Array.isArray(data.plans) ? data.plans : []))
      .catch(() => setError('Could not load plans. Please try again.'))
      .finally(() => setLoadingPlans(false));
  }, [isOpen]);

  const onKey = useCallback(
    (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !processing) onClose();
    },
    [processing, onClose]
  );
  useEffect(() => {
    if (!isOpen) return;
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [isOpen, onKey]);

  const selectedPlan = plans.find((p) => p.id === selectedId) || null;
  const fullPriceOf = (p: PlanOption) => Number(p.price) || 0;
  // Same sale % the homepage shows (lib/pricing.ts); create-order accepts it as the floor.
  const salePercentOf = (p: PlanOption) => getSalePercent(p.name, p.duration);
  // The client's own loyalty price (checked again by create-order) beats the sale price.
  const priceOf = (p: PlanOption) => loyaltyPrices[p.name] ?? applyPercent(fullPriceOf(p), salePercentOf(p));
  const offOf = (p: PlanOption) => {
    const full = fullPriceOf(p);
    return full ? Math.round((1 - priceOf(p) / full) * 100) : 0;
  };
  const hasLoyalty = Object.keys(loyaltyPrices).length > 0;
  const orderedPlans = [...plans].sort((a, b) => Number(b.name in loyaltyPrices) - Number(a.name in loyaltyPrices));

  const payable = selectedPlan ? promo?.total ?? priceOf(selectedPlan) : 0;

  const selectPlan = (id: number) => {
    setSelectedId(id);
    setPromo(null); // the discount was worked out for the other plan
    setPromoError('');
  };

  const applyPromo = async () => {
    if (!selectedPlan || !promoInput.trim()) return;
    setCheckingPromo(true);
    setPromoError('');
    try {
      const res = await fetch('/api/promo-codes/validate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${localStorage.getItem('token') ?? ''}`,
        },
        body: JSON.stringify({ code: promoInput, cartTotal: priceOf(selectedPlan), planName: selectedPlan.name }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setPromo({ code: data.promoCode.code, discount: data.discountAmount, total: data.finalAmount });
    } catch (err: any) {
      setPromoError(err?.message || 'Could not check this code. Please try again.');
    } finally {
      setCheckingPromo(false);
    }
  };

  const handlePay = async () => {
    if (!selectedPlan || !user?.email) return;
    setError('');
    setProcessing(true);
    try {
      const orderRes = await fetch('/api/payment/create-order', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${localStorage.getItem('token') ?? ''}`,
        },
        body: JSON.stringify({
          gateway,
          amount: payable,
          promoCode: promo?.code ?? null,
          planId: selectedPlan.id,
          planName: selectedPlan.name,
          name: user.name || '',
          email: user.email,
          phone: user.phone || '',
          termsAccepted: true, // accepted by clicking Pay — see the notice above the button
          termsVersion: TERMS_VERSION,
        }),
      });
      if (!orderRes.ok) {
        const errData = await orderRes.json().catch(() => ({}));
        throw new Error(errData.error || 'Failed to start payment. Please try again.');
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
        const verifyRes = await fetch('/api/payment/verify', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            orderId: orderData.orderId,
            planId: selectedPlan.id,
            name: user.name || '',
            email: user.email,
          }),
        });
        if (!verifyRes.ok) {
          const errData = await verifyRes.json().catch(() => ({}));
          if (errData.notPaid) {
            setProcessing(false);
            if (result.paymentDetails) setError(errData.error);
            return;
          }
          if (errData.pending) {
            // Bank hasn't confirmed yet; the webhook activates the plan once it does.
            setProcessing(false);
            setError(errData.error);
            return;
          }
          throw new Error(errData.error || 'Verification failed');
        }
        if (promo) {
          fetch('/api/promo-codes/apply', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ code: promo.code }),
          }).catch(() => {});
        }
        setDone(true);
        setProcessing(false);
        onRenewed();
      } catch (err: any) {
        setProcessing(false);
        setError(
          `Payment received but activation failed. Please contact support with Order ID: ${orderData.orderId}`
        );
      }
    } catch (err: any) {
      setError(err.message || 'Something went wrong. Please try again.');
      setProcessing(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[60] flex items-center justify-center bg-black/70 backdrop-blur-sm p-3 md:p-6"
          onClick={() => !processing && onClose()}
        >
          <motion.div
            initial={{ scale: 0.96, y: 20, opacity: 0 }}
            animate={{ scale: 1, y: 0, opacity: 1 }}
            exit={{ scale: 0.96, y: 20, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 300, damping: 28 }}
            className="relative w-full max-w-md max-h-[90vh] overflow-y-auto rounded-2xl border border-white/10 bg-[#0b1120] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-label="Renew subscription"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-5 py-4 border-b border-white/10">
              <h3 className="text-lg font-bold text-white flex items-center gap-2">
                <RefreshCw size={18} className="text-brand-blue" /> Renew Subscription
              </h3>
              <button
                type="button"
                onClick={onClose}
                disabled={processing}
                aria-label="Close"
                className="w-9 h-9 flex items-center justify-center rounded-lg border border-white/10 text-gray-400 hover:text-white hover:bg-white/5 disabled:opacity-40"
              >
                <X size={18} />
              </button>
            </div>

            {done ? (
              /* Success state */
              <div className="p-8 text-center">
                <div className="w-16 h-16 mx-auto rounded-full bg-green-500/15 border border-green-500/30 flex items-center justify-center mb-4">
                  <Check size={30} className="text-green-400" />
                </div>
                <h4 className="text-xl font-bold text-white mb-2">You&apos;re active again!</h4>
                <p className="text-gray-400 text-sm mb-6">
                  Your {selectedPlan?.name} is now active. Welcome back — let&apos;s get to work.
                </p>
                <button
                  type="button"
                  onClick={onClose}
                  className="w-full py-3 rounded-xl bg-brand-blue text-white font-semibold hover:bg-blue-600 transition-colors"
                >
                  Go to Dashboard
                </button>
              </div>
            ) : (
              <div className="p-5">
                <p className="text-sm text-gray-400 mb-4">
                  {hasLoyalty
                    ? 'Your loyalty prices are ready: an extra reward on top of the sale for training with us before.'
                    : 'Pick a plan to continue your coaching.'}{' '}
                  If you still have days left, you won&apos;t lose them.
                </p>

                {loadingPlans ? (
                  <div className="flex items-center justify-center py-10 text-gray-400">
                    <Loader2 className="animate-spin mr-2" size={18} /> Loading plans…
                  </div>
                ) : (
                  <div className="space-y-2 mb-5">
                    {orderedPlans.map((p) => {
                      const active = p.id === selectedId;
                      const off = offOf(p);
                      return (
                        <button
                          key={p.id}
                          type="button"
                          onClick={() => selectPlan(p.id)}
                          disabled={processing || checkingPromo}
                          aria-pressed={active}
                          className={`w-full flex items-center justify-between px-4 py-3 rounded-xl border text-left transition-all ${
                            active
                              ? 'border-brand-blue bg-brand-blue/10'
                              : 'border-white/10 bg-white/[0.02] hover:border-white/20'
                          }`}
                        >
                          <span className="flex items-center gap-3">
                            <span
                              className={`w-4 h-4 rounded-full border flex items-center justify-center flex-shrink-0 ${
                                active ? 'border-brand-blue bg-brand-blue' : 'border-white/30'
                              }`}
                            >
                              {active && <Check size={11} className="text-white" />}
                            </span>
                            <span className="text-sm font-medium text-white">
                              {p.name}
                              {p.name in loyaltyPrices && (
                                <span className="block text-[11px] font-semibold text-brand-gold">Your loyalty price</span>
                              )}
                            </span>
                          </span>
                          <span className="flex flex-col items-end flex-shrink-0 ml-3">
                            {off > 0 && (
                              <span className="flex items-center gap-1.5 text-[11px]">
                                <span className="text-gray-500 line-through">{formatINR(fullPriceOf(p))}</span>
                                <span className="font-semibold text-green-400">{off}% OFF</span>
                              </span>
                            )}
                            <span className="text-brand-gold font-bold">{formatINR(priceOf(p))}</span>
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}

                {selectedPlan && (
                  <div className="mb-4">
                    {promo ? (
                      <div className="flex items-center justify-between gap-3 rounded-xl border border-green-500/30 bg-green-500/10 px-4 py-2">
                        <p className="text-sm text-green-400">
                          <span className="font-semibold">{promo.code}</span>: {formatINR(promo.discount)} off
                        </p>
                        <button
                          type="button"
                          onClick={() => setPromo(null)}
                          disabled={processing}
                          className="min-h-[44px] px-2 text-sm text-gray-300 underline disabled:opacity-40"
                        >
                          Remove
                        </button>
                      </div>
                    ) : (
                      <form
                        className="flex gap-2"
                        onSubmit={(e) => {
                          e.preventDefault();
                          applyPromo();
                        }}
                      >
                        <input
                          type="text"
                          value={promoInput}
                          onChange={(e) => {
                            setPromoInput(e.target.value.toUpperCase());
                            setPromoError('');
                          }}
                          placeholder="Promo code"
                          aria-label="Promo code"
                          disabled={processing || checkingPromo}
                          className="min-w-0 flex-1 rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-base text-white placeholder-gray-500 focus:border-brand-blue focus:outline-none"
                        />
                        <button
                          type="submit"
                          disabled={processing || checkingPromo || !promoInput.trim()}
                          className="min-h-[44px] rounded-xl border border-white/20 px-5 text-sm font-semibold text-white hover:bg-white/5 disabled:opacity-40"
                        >
                          {checkingPromo ? 'Checking' : 'Apply'}
                        </button>
                      </form>
                    )}
                    {promoError && <p role="alert" className="mt-2 text-xs leading-relaxed text-red-400">{promoError}</p>}
                  </div>
                )}

                {payglocalAvailable && (
                  <div className="mb-4">
                    <GatewayPicker international={international} value={gateway} onChange={setGateway} disabled={processing} />
                  </div>
                )}

                {error && (
                  <p className="text-red-400 text-xs mb-3 leading-relaxed">{error}</p>
                )}

                <p className="text-[11px] text-gray-500 mb-3 leading-relaxed">
                  By paying you agree to our{' '}
                  <a href="/terms-of-service" target="_blank" rel="noopener noreferrer" className="text-brand-blue hover:underline">Terms</a>,{' '}
                  <a href="/refund-policy" target="_blank" rel="noopener noreferrer" className="text-brand-blue hover:underline">Refund</a> and{' '}
                  <a href="/cancellation-policy" target="_blank" rel="noopener noreferrer" className="text-brand-blue hover:underline">Cancellation</a> policies.
                  The plan is non-refundable once activated.
                </p>

                <button
                  type="button"
                  onClick={handlePay}
                  disabled={!selectedPlan || processing || checkingPromo}
                  className={`w-full py-3 rounded-xl font-bold transition-all flex items-center justify-center gap-2 ${
                    !selectedPlan || processing
                      ? 'bg-white/[0.06] text-gray-500 cursor-not-allowed'
                      : 'bg-brand-blue text-white hover:bg-blue-600 shadow-lg shadow-brand-blue/25'
                  }`}
                >
                  {processing ? (
                    <>
                      <Loader2 className="animate-spin" size={18} /> Processing…
                    </>
                  ) : selectedPlan ? (
                    `Pay ${formatINR(payable)} & Renew`
                  ) : (
                    'Select a plan'
                  )}
                </button>

                <p className="flex items-center justify-center gap-1.5 text-[11px] text-gray-500 mt-3">
                  <ShieldCheck size={13} /> Secure payment via {gateway === 'payglocal' ? 'PayGlocal' : 'Cashfree'}
                </p>
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
