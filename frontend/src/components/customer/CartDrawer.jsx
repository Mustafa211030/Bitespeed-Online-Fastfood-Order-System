import { useDispatch, useSelector } from 'react-redux';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Plus, Minus, Trash2, ShoppingBag, ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { selectCartItems, selectCartOpen, selectCartSubtotal, closeCart, updateQuantity, removeFromCart } from '../../store/slices/cartSlice';
import { selectIsAuthenticated } from '../../store/slices/authSlice';
import { setAuthModal } from '../../store/slices/uiSlice';

export default function CartDrawer() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const isOpen = useSelector(selectCartOpen);
  const items = useSelector(selectCartItems);
  const subtotal = useSelector(selectCartSubtotal);
  const isAuthenticated = useSelector(selectIsAuthenticated);

  const handleCheckout = () => {
    dispatch(closeCart());
    if (!isAuthenticated) { dispatch(setAuthModal('login')); return; }
    navigate('/checkout');
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40" onClick={() => dispatch(closeCart())} />
          <motion.div initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 30, stiffness: 300 }}
            className="fixed right-0 top-0 bottom-0 w-full max-w-md bg-dark-800 border-l border-white/10 z-50 flex flex-col">
            {/* Header */}
            <div className="flex items-center justify-between p-6 border-b border-white/10">
              <h2 className="font-display text-xl font-bold text-white flex items-center gap-2">
                <ShoppingBag size={20} className="text-brand-400" /> Your Cart
                {items.length > 0 && <span className="badge-brand">{items.length}</span>}
              </h2>
              <button onClick={() => dispatch(closeCart())} className="btn-ghost p-2"><X size={18} /></button>
            </div>

            {/* Items */}
            <div className="flex-1 overflow-y-auto scrollbar-thin p-4 space-y-3">
              {items.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full gap-4 text-white/30">
                  <ShoppingBag size={64} strokeWidth={1} />
                  <p className="font-display text-lg">Your cart is empty</p>
                  <button onClick={() => { dispatch(closeCart()); navigate('/menu'); }} className="btn-brand text-sm">
                    Browse Menu
                  </button>
                </div>
              ) : items.map(item => (
                <motion.div key={item.cartKey} layout initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}
                  className="flex gap-3 glass-card p-3">
                  <img src={item.imageURL} alt={item.name} className="w-16 h-16 rounded-xl object-cover flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-white text-sm truncate">{item.name}</p>
                    {item.selectedCustomizations && Object.entries(item.selectedCustomizations).map(([k, v]) => (
                      <p key={k} className="text-xs text-white/40">{k}: {v.label}</p>
                    ))}
                    <p className="text-brand-400 font-semibold text-sm mt-1">${item.price.toFixed(2)}</p>
                  </div>
                  <div className="flex flex-col items-end justify-between">
                    <button onClick={() => dispatch(removeFromCart(item.cartKey))} className="text-white/30 hover:text-red-400 transition-colors">
                      <Trash2 size={14} />
                    </button>
                    <div className="flex items-center gap-2">
                      <button onClick={() => dispatch(updateQuantity({ cartKey: item.cartKey, quantity: item.quantity - 1 }))}
                        className="w-7 h-7 rounded-lg bg-white/10 hover:bg-brand-500/30 flex items-center justify-center transition-colors">
                        <Minus size={12} />
                      </button>
                      <span className="text-white font-medium text-sm w-4 text-center">{item.quantity}</span>
                      <button onClick={() => dispatch(updateQuantity({ cartKey: item.cartKey, quantity: item.quantity + 1 }))}
                        className="w-7 h-7 rounded-lg bg-white/10 hover:bg-brand-500/30 flex items-center justify-center transition-colors">
                        <Plus size={12} />
                      </button>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>

            {/* Footer */}
            {items.length > 0 && (
              <div className="p-6 border-t border-white/10 space-y-4">
                <div className="flex justify-between text-white/70 text-sm">
                  <span>Subtotal</span>
                  <span className="text-white font-semibold">${subtotal.toFixed(2)}</span>
                </div>
                <p className="text-xs text-white/40">Tax & delivery calculated at checkout</p>
                <button onClick={handleCheckout} className="btn-brand w-full flex items-center justify-center gap-2">
                  Checkout <ArrowRight size={16} />
                </button>
              </div>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
