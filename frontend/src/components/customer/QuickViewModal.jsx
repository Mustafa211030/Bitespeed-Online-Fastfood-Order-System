import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Plus, Minus, Star, Clock, ShoppingCart, Flame } from 'lucide-react';
import { setQuickViewItem } from '../../store/slices/uiSlice';
import { addToCart, openCart } from '../../store/slices/cartSlice';
import toast from 'react-hot-toast';

export default function QuickViewModal() {
  const dispatch = useDispatch();
  const item = useSelector(s => s.ui.quickViewItem);
  const [quantity, setQuantity] = useState(1);
  const [selections, setSelections] = useState({});

  if (!item) return null;

  const close = () => { dispatch(setQuickViewItem(null)); setQuantity(1); setSelections({}); };

  const totalModifier = Object.values(selections).reduce((sum, opt) => sum + (opt?.priceModifier || 0), 0);
  const totalPrice = (item.price + totalModifier) * quantity;

  const handleAdd = () => {
    const missing = item.customizationOptions?.filter(o => o.required && !selections[o.name]);
    if (missing?.length > 0) { toast.error(`Please select: ${missing.map(m => m.name).join(', ')}`); return; }
    dispatch(addToCart({ ...item, selectedCustomizations: selections, quantity }));
    dispatch(openCart());
    toast.success(`${item.name} added!`);
    close();
  };

  return (
    <AnimatePresence>
      <motion.div className="fixed inset-0 z-[90] flex items-end sm:items-center justify-center p-0 sm:p-4"
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
        <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={close} />
        <motion.div initial={{ y: '100%', opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: '100%' }}
          transition={{ type: 'spring', damping: 30 }}
          className="relative w-full max-w-lg glass-card overflow-hidden sm:rounded-2xl rounded-t-2xl max-h-[90vh] flex flex-col">
          {/* Image */}
          <div className="relative h-56 flex-shrink-0">
            <img src={item.imageURL} alt={item.name} className="w-full h-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-dark-800 via-transparent to-transparent" />
            <button onClick={close} className="absolute top-4 right-4 w-8 h-8 rounded-full bg-black/40 backdrop-blur-sm flex items-center justify-center text-white hover:bg-black/60">
              <X size={16} />
            </button>
            {item.isTrending && <span className="absolute top-4 left-4 badge-brand"><Flame size={10} /> Trending</span>}
          </div>

          {/* Scrollable content */}
          <div className="overflow-y-auto scrollbar-thin flex-1">
            <div className="p-6">
              <div className="flex justify-between items-start mb-2">
                <h2 className="font-display text-xl font-bold text-white">{item.name}</h2>
                <div className="flex items-center gap-1 text-yellow-400">
                  <Star size={14} fill="currentColor" />
                  <span className="text-sm font-medium">{item.ratings?.average?.toFixed(1) || 'New'}</span>
                </div>
              </div>
              <p className="text-white/60 text-sm mb-2">{item.description}</p>
              <div className="flex items-center gap-4 text-xs text-white/40 mb-6">
                <span className="flex items-center gap-1"><Clock size={11} /> {item.prepTime} min</span>
                {item.calories && <span className="flex items-center gap-1"><Flame size={11} /> {item.calories} cal</span>}
              </div>

              {/* Customizations */}
              {item.customizationOptions?.map(opt => (
                <div key={opt.name} className="mb-5">
                  <p className="font-medium text-white text-sm mb-2">
                    {opt.name} {opt.required && <span className="text-red-400 text-xs">*required</span>}
                  </p>
                  <div className="grid grid-cols-2 gap-2">
                    {opt.options.map(o => (
                      <button key={o.label}
                        onClick={() => setSelections(p => ({ ...p, [opt.name]: o }))}
                        className={`px-3 py-2 rounded-xl text-sm font-medium transition-all border ${selections[opt.name]?.label === o.label ? 'border-brand-500 bg-brand-500/20 text-brand-400' : 'border-white/10 text-white/60 hover:border-white/30'}`}>
                        {o.label}
                        {o.priceModifier > 0 && <span className="text-xs text-white/40 ml-1">+${o.priceModifier.toFixed(2)}</span>}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Footer */}
          <div className="p-6 border-t border-white/10 flex items-center gap-4 flex-shrink-0">
            <div className="flex items-center gap-3">
              <button onClick={() => setQuantity(Math.max(1, quantity - 1))} className="w-9 h-9 rounded-xl bg-white/10 hover:bg-white/20 flex items-center justify-center">
                <Minus size={14} />
              </button>
              <span className="font-bold text-white w-5 text-center">{quantity}</span>
              <button onClick={() => setQuantity(quantity + 1)} className="w-9 h-9 rounded-xl bg-white/10 hover:bg-white/20 flex items-center justify-center">
                <Plus size={14} />
              </button>
            </div>
            <button onClick={handleAdd} className="btn-brand flex-1 flex items-center justify-center gap-2">
              <ShoppingCart size={16} /> Add · ${totalPrice.toFixed(2)}
            </button>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
