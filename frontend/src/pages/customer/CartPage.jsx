import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Trash2, Plus, Minus, ShoppingBag, ArrowRight, Tag } from 'lucide-react';
import { selectCartItems, selectCartSubtotal, updateQuantity, removeFromCart, clearCart } from '../../store/slices/cartSlice';
import { selectIsAuthenticated } from '../../store/slices/authSlice';
import { setAuthModal } from '../../store/slices/uiSlice';

const TAX_RATE = 0.08;
const DELIVERY_FEE = 3.99;
const FREE_DELIVERY_THRESHOLD = 35;

export default function CartPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const items = useSelector(selectCartItems);
  const subtotal = useSelector(selectCartSubtotal);
  const isAuthenticated = useSelector(selectIsAuthenticated);

  const tax = subtotal * TAX_RATE;
  const delivery = subtotal >= FREE_DELIVERY_THRESHOLD ? 0 : DELIVERY_FEE;
  const total = subtotal + tax + delivery;

  const handleCheckout = () => {
    if (!isAuthenticated) { dispatch(setAuthModal('login')); return; }
    navigate('/checkout');
  };

  if (items.length === 0) {
    return (
      <div className="min-h-screen pt-24 flex flex-col items-center justify-center text-white/30 gap-6">
        <ShoppingBag size={80} strokeWidth={1} />
        <div className="text-center">
          <p className="font-display text-2xl text-white/50 mb-2">Your cart is empty</p>
          <p className="text-sm">Add some delicious items to get started</p>
        </div>
        <button onClick={() => navigate('/menu')} className="btn-brand">Browse Menu</button>
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-24 pb-20 bg-dark-900">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between mb-8">
          <h1 className="font-display text-3xl font-black text-white">Your Cart</h1>
          <button onClick={() => dispatch(clearCart())} className="text-sm text-red-400 hover:text-red-300 flex items-center gap-1">
            <Trash2 size={14} /> Clear all
          </button>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Items list */}
          <div className="lg:col-span-2 space-y-3">
            {items.map((item, i) => {
              const customExtra = Object.values(item.selectedCustomizations || {}).reduce((s, v) => s + (v?.priceModifier || 0), 0);
              const itemTotal = (item.price + customExtra) * item.quantity;
              return (
                <motion.div key={item.cartKey} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}
                  className="glass-card p-4 flex gap-4">
                  <img src={item.imageURL} alt={item.name} className="w-20 h-20 rounded-xl object-cover flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="font-display font-semibold text-white">{item.name}</p>
                    {Object.entries(item.selectedCustomizations || {}).map(([k, v]) => (
                      <p key={k} className="text-xs text-white/40">{k}: {v.label}{v.priceModifier > 0 ? ` (+$${v.priceModifier.toFixed(2)})` : ''}</p>
                    ))}
                    <p className="text-brand-400 font-bold mt-1">${itemTotal.toFixed(2)}</p>
                  </div>
                  <div className="flex flex-col items-end justify-between">
                    <button onClick={() => dispatch(removeFromCart(item.cartKey))} className="text-white/30 hover:text-red-400 transition-colors">
                      <Trash2 size={15} />
                    </button>
                    <div className="flex items-center gap-2">
                      <button onClick={() => dispatch(updateQuantity({ cartKey: item.cartKey, quantity: item.quantity - 1 }))}
                        className="w-8 h-8 rounded-lg bg-white/10 hover:bg-brand-500/20 flex items-center justify-center transition-colors">
                        <Minus size={13} />
                      </button>
                      <span className="text-white font-bold w-4 text-center text-sm">{item.quantity}</span>
                      <button onClick={() => dispatch(updateQuantity({ cartKey: item.cartKey, quantity: item.quantity + 1 }))}
                        className="w-8 h-8 rounded-lg bg-white/10 hover:bg-brand-500/20 flex items-center justify-center transition-colors">
                        <Plus size={13} />
                      </button>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>

          {/* Order summary */}
          <div className="lg:col-span-1">
            <div className="glass-card p-6 sticky top-24">
              <h2 className="font-display font-bold text-white text-lg mb-5">Order Summary</h2>
              <div className="space-y-3 text-sm">
                <div className="flex justify-between text-white/60"><span>Subtotal</span><span className="text-white">${subtotal.toFixed(2)}</span></div>
                <div className="flex justify-between text-white/60"><span>Tax (8%)</span><span className="text-white">${tax.toFixed(2)}</span></div>
                <div className="flex justify-between text-white/60">
                  <span>Delivery</span>
                  <span className={delivery === 0 ? 'text-green-400' : 'text-white'}>
                    {delivery === 0 ? 'FREE' : `$${delivery.toFixed(2)}`}
                  </span>
                </div>
                {delivery > 0 && (
                  <p className="text-xs text-white/30 flex items-center gap-1">
                    <Tag size={11} /> Add ${(FREE_DELIVERY_THRESHOLD - subtotal).toFixed(2)} more for free delivery
                  </p>
                )}
                <hr className="border-white/10 my-2" />
                <div className="flex justify-between text-white font-bold text-base">
                  <span>Total</span>
                  <span className="text-brand-400">${total.toFixed(2)}</span>
                </div>
              </div>
              <button onClick={handleCheckout} className="btn-brand w-full mt-6 flex items-center justify-center gap-2">
                Proceed to Checkout <ArrowRight size={16} />
              </button>
              <button onClick={() => navigate('/menu')} className="btn-ghost w-full mt-2 text-sm">
                ← Continue Shopping
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
