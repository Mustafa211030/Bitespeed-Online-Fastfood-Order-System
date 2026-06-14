import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { MapPin, CreditCard, CheckCircle, Tag, Loader2, ChevronRight } from 'lucide-react';
import toast from 'react-hot-toast';
import { selectCartItems, selectCartSubtotal, clearCart } from '../../store/slices/cartSlice';
import { selectCurrentUser } from '../../store/slices/authSlice';
import { useCreateOrderMutation, useCreatePaymentIntentMutation, useConfirmPaymentMutation } from '../../store/slices/orderSlice';

const STEPS = ['Address', 'Payment', 'Confirm'];
const TAX = 0.08;
const DELIVERY = 3.99;
const FREE_THRESHOLD = 35;

export default function CheckoutPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const items = useSelector(selectCartItems);
  const subtotal = useSelector(selectCartSubtotal);
  const user = useSelector(selectCurrentUser);

  const [step, setStep] = useState(0);
  const [coupon, setCoupon] = useState('');
  const [couponApplied, setCouponApplied] = useState(null);
  const [address, setAddress] = useState(
    user?.addresses?.find(a => a.isDefault) || { street: '', city: '', state: '', zipCode: '', country: 'US' }
  );
  const [paymentMethod, setPaymentMethod] = useState('stripe');
  const [specialInstructions, setSpecialInstructions] = useState('');
  const [placedOrder, setPlacedOrder] = useState(null);

  const [createOrder, { isLoading: creatingOrder }] = useCreateOrderMutation();
  const [createIntent, { isLoading: creatingIntent }] = useCreatePaymentIntentMutation();
  const [confirmPayment, { isLoading: confirming }] = useConfirmPaymentMutation();

  const tax = subtotal * TAX;
  const delivery = subtotal >= FREE_THRESHOLD ? 0 : DELIVERY;
  const discount = couponApplied?.discount || 0;
  const total = subtotal + tax + delivery - discount;

  const handleApplyCoupon = async () => {
    if (!coupon.trim()) return;
    try {
      const res = await fetch(`/api/v1/payments/validate-coupon?code=${coupon}&orderAmount=${subtotal}`, { credentials: 'include' });
      const data = await res.json();
      if (data.success) { setCouponApplied(data.data); toast.success('Coupon applied! 🎉'); }
      else toast.error(data.message);
    } catch { toast.error('Failed to validate coupon'); }
  };

  const handlePlaceOrder = async () => {
    try {
      const orderPayload = {
        items: items.map(i => ({
          menuItem: i._id,
          quantity: i.quantity,
          customizations: Object.entries(i.selectedCustomizations || {}).map(([name, opt]) => ({ name, selectedOption: opt.label, priceModifier: opt.priceModifier || 0 })),
        })),
        deliveryAddress: address,
        couponCode: couponApplied ? coupon : undefined,
        paymentMethod,
        specialInstructions,
      };

      const orderRes = await createOrder(orderPayload).unwrap();
      const order = orderRes.data.order;

      if (paymentMethod !== 'cash_on_delivery') {
        const intentRes = await createIntent({ orderId: order._id }).unwrap();
        await confirmPayment({ orderId: order._id, paymentIntentId: intentRes.data.paymentIntentId }).unwrap();
      }

      setPlacedOrder(order);
      dispatch(clearCart());
      setStep(2);
    } catch (err) {
      toast.error(err?.data?.message || 'Failed to place order');
    }
  };

  const isLoading = creatingOrder || creatingIntent || confirming;

  if (items.length === 0 && !placedOrder) {
    navigate('/cart'); return null;
  }

  return (
    <div className="min-h-screen pt-24 pb-20 bg-dark-900">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <h1 className="font-display text-3xl font-black text-white mb-8">Checkout</h1>

        {/* Step indicator */}
        <div className="flex items-center gap-2 mb-10">
          {STEPS.map((s, i) => (
            <div key={s} className="flex items-center gap-2">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold transition-all
                ${i < step ? 'bg-green-500 text-white' : i === step ? 'bg-brand-500 text-white shadow-glow-sm' : 'bg-white/10 text-white/40'}`}>
                {i < step ? '✓' : i + 1}
              </div>
              <span className={`text-sm font-medium hidden sm:block ${i === step ? 'text-white' : 'text-white/40'}`}>{s}</span>
              {i < STEPS.length - 1 && <ChevronRight size={14} className="text-white/20 mx-1" />}
            </div>
          ))}
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            <AnimatePresence mode="wait">
              {/* Step 0: Address */}
              {step === 0 && (
                <motion.div key="address" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}
                  className="glass-card p-6 space-y-4">
                  <h2 className="font-display font-bold text-white flex items-center gap-2"><MapPin size={18} className="text-brand-400" /> Delivery Address</h2>

                  {user?.addresses?.length > 0 && (
                    <div className="space-y-2 mb-4">
                      <p className="text-xs text-white/40 uppercase tracking-wider">Saved addresses</p>
                      {user.addresses.map((addr) => (
                        <button key={addr._id}
                          onClick={() => setAddress(addr)}
                          className={`w-full text-left px-4 py-3 rounded-xl border transition-all text-sm
                            ${address._id === addr._id ? 'border-brand-500 bg-brand-500/10 text-white' : 'border-white/10 text-white/60 hover:border-white/20'}`}
                        >
                          <span className="font-medium">{addr.label}</span> — {addr.street}, {addr.city}
                        </button>
                      ))}
                      <p className="text-xs text-white/30 pt-1">Or enter a new address below:</p>
                    </div>
                  )}

                  <input value={address.street} onChange={e => setAddress(p => ({ ...p, street: e.target.value }))} placeholder="Street address *" className="input-glass" />
                  <div className="grid grid-cols-2 gap-3">
                    <input value={address.city} onChange={e => setAddress(p => ({ ...p, city: e.target.value }))} placeholder="City *" className="input-glass" />
                    <input value={address.state} onChange={e => setAddress(p => ({ ...p, state: e.target.value }))} placeholder="State *" className="input-glass" />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <input value={address.zipCode} onChange={e => setAddress(p => ({ ...p, zipCode: e.target.value }))} placeholder="ZIP Code *" className="input-glass" />
                    <input value={address.country} onChange={e => setAddress(p => ({ ...p, country: e.target.value }))} placeholder="Country" className="input-glass" />
                  </div>
                  <textarea value={specialInstructions} onChange={e => setSpecialInstructions(e.target.value)}
                    placeholder="Special instructions (optional)…" rows={3} className="input-glass resize-none" />

                  <button
                    onClick={() => { if (!address.street || !address.city || !address.state || !address.zipCode) { toast.error('Fill required address fields'); return; } setStep(1); }}
                    className="btn-brand w-full">Continue to Payment</button>
                </motion.div>
              )}

              {/* Step 1: Payment */}
              {step === 1 && (
                <motion.div key="payment" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}
                  className="space-y-4">
                  <div className="glass-card p-6">
                    <h2 className="font-display font-bold text-white flex items-center gap-2 mb-4"><CreditCard size={18} className="text-brand-400" /> Payment Method</h2>
                    <div className="space-y-2">
                      {[
                        { id: 'stripe', label: 'Credit / Debit Card (Stripe)', icon: '💳' },
                        { id: 'paypal', label: 'PayPal', icon: '🅿️' },
                        { id: 'cash_on_delivery', label: 'Cash on Delivery', icon: '💵' },
                      ].map(pm => (
                        <button key={pm.id} onClick={() => setPaymentMethod(pm.id)}
                          className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl border transition-all text-sm
                            ${paymentMethod === pm.id ? 'border-brand-500 bg-brand-500/10 text-white' : 'border-white/10 text-white/60 hover:border-white/20'}`}
                        >
                          <span className="text-xl">{pm.icon}</span> {pm.label}
                        </button>
                      ))}
                    </div>
                    {paymentMethod === 'stripe' && (
                      <div className="mt-4 p-4 rounded-xl bg-white/5 border border-white/10">
                        <p className="text-xs text-white/40 mb-3">Card details (demo — no real charges)</p>
                        <input placeholder="Card number: 4242 4242 4242 4242" className="input-glass text-sm mb-2" readOnly />
                        <div className="grid grid-cols-2 gap-2">
                          <input placeholder="MM/YY: 12/26" className="input-glass text-sm" readOnly />
                          <input placeholder="CVC: 123" className="input-glass text-sm" readOnly />
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Coupon */}
                  <div className="glass-card p-6">
                    <h2 className="font-display font-bold text-white flex items-center gap-2 mb-4"><Tag size={16} className="text-brand-400" /> Coupon Code</h2>
                    <div className="flex gap-2">
                      <input value={coupon} onChange={e => setCoupon(e.target.value.toUpperCase())} placeholder="e.g. WELCOME20" className="input-glass flex-1" />
                      <button onClick={handleApplyCoupon} className="btn-outline px-4 text-sm">Apply</button>
                    </div>
                    {couponApplied && <p className="text-green-400 text-sm mt-2">✓ ${couponApplied.discount.toFixed(2)} discount applied</p>}
                  </div>

                  <div className="flex gap-3">
                    <button onClick={() => setStep(0)} className="btn-ghost px-6">← Back</button>
                    <button onClick={handlePlaceOrder} disabled={isLoading} className="btn-brand flex-1 flex items-center justify-center gap-2">
                      {isLoading ? <><Loader2 size={16} className="animate-spin" /> Processing…</> : `Place Order · $${total.toFixed(2)}`}
                    </button>
                  </div>
                </motion.div>
              )}

              {/* Step 2: Confirmation */}
              {step === 2 && placedOrder && (
                <motion.div key="confirm" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
                  className="glass-card p-8 text-center">
                  <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', delay: 0.2 }}
                    className="w-20 h-20 rounded-full bg-green-500/20 border border-green-500/30 flex items-center justify-center mx-auto mb-6">
                    <CheckCircle size={40} className="text-green-400" />
                  </motion.div>
                  <h2 className="font-display text-2xl font-black text-white mb-2">Order Confirmed! 🎉</h2>
                  <p className="text-white/50 mb-4">Your order <span className="text-brand-400 font-mono font-bold">{placedOrder.orderNumber}</span> has been placed.</p>
                  <p className="text-white/40 text-sm mb-8">Estimated delivery: ~45 minutes</p>
                  <div className="flex flex-col sm:flex-row gap-3 justify-center">
                    <button onClick={() => navigate(`/orders/${placedOrder._id}/track`)} className="btn-brand">Track Order</button>
                    <button onClick={() => navigate('/menu')} className="btn-outline">Order More</button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Order summary sidebar */}
          <div className="glass-card p-6 h-fit sticky top-24">
            <h3 className="font-display font-bold text-white mb-4">Summary</h3>
            <div className="space-y-2 mb-4 max-h-48 overflow-y-auto scrollbar-thin">
              {items.map(item => {
                const extra = Object.values(item.selectedCustomizations || {}).reduce((s, v) => s + (v?.priceModifier || 0), 0);
                return (
                  <div key={item.cartKey} className="flex justify-between text-sm">
                    <span className="text-white/60 truncate max-w-[70%]">{item.name} ×{item.quantity}</span>
                    <span className="text-white">${((item.price + extra) * item.quantity).toFixed(2)}</span>
                  </div>
                );
              })}
            </div>
            <hr className="border-white/10 mb-3" />
            {[['Subtotal', `$${subtotal.toFixed(2)}`], ['Tax', `$${tax.toFixed(2)}`], ['Delivery', delivery === 0 ? 'FREE' : `$${delivery.toFixed(2)}`], ...(discount ? [['Coupon', `-$${discount.toFixed(2)}`]] : [])].map(([k, v]) => (
              <div key={k} className="flex justify-between text-sm text-white/60 mb-1">
                <span>{k}</span>
                <span className={v === 'FREE' ? 'text-green-400' : k === 'Coupon' ? 'text-green-400' : 'text-white'}>{v}</span>
              </div>
            ))}
            <hr className="border-white/10 my-3" />
            <div className="flex justify-between font-bold text-white">
              <span>Total</span>
              <span className="text-brand-400 text-lg">${total.toFixed(2)}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
