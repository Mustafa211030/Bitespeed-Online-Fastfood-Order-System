import { useState } from 'react';
import { motion } from 'framer-motion';
import { Plus, Star, Clock, Zap, Heart } from 'lucide-react';
import { useDispatch } from 'react-redux';
import { addToCart, openCart } from '../../store/slices/cartSlice';
import { setQuickViewItem } from '../../store/slices/uiSlice';
import toast from 'react-hot-toast';

export default function MenuItemCard({ item, index = 0 }) {
  const dispatch = useDispatch();
  const [liked, setLiked] = useState(false);
  const [adding, setAdding] = useState(false);

  const hasOptions = item.customizationOptions?.length > 0;

  const handleAddToCart = async (e) => {
    e.stopPropagation();
    if (hasOptions) { dispatch(setQuickViewItem(item)); return; }
    setAdding(true);
    dispatch(addToCart({ ...item, selectedCustomizations: {} }));
    dispatch(openCart());
    toast.success(`${item.name} added to cart!`);
    setTimeout(() => setAdding(false), 600);
  };

  return (
    <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.05 }}
      onClick={() => dispatch(setQuickViewItem(item))}
      className="glass-card-hover group cursor-pointer overflow-hidden">
      {/* Image */}
      <div className="relative h-48 overflow-hidden rounded-t-2xl">
        <img src={item.imageURL} alt={item.name} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" />
        <div className="absolute inset-0 bg-gradient-to-t from-dark-900/80 via-transparent to-transparent" />

        {/* Badges */}
        <div className="absolute top-3 left-3 flex gap-1.5 flex-wrap">
          {item.isTrending && <span className="badge-brand text-xs"><Zap size={10} /> Trending</span>}
          {item.discount?.percentage > 0 && <span className="badge bg-green-500/90 text-white text-xs">-{item.discount.percentage}%</span>}
        </div>

        {/* Like */}
        <button onClick={(e) => { e.stopPropagation(); setLiked(!liked); }}
          className={`absolute top-3 right-3 w-8 h-8 rounded-full backdrop-blur-sm flex items-center justify-center transition-all ${liked ? 'bg-red-500 text-white' : 'bg-black/30 text-white/60 hover:text-white'}`}>
          <Heart size={14} fill={liked ? 'currentColor' : 'none'} />
        </button>

        {/* Prep time */}
        <div className="absolute bottom-3 right-3 flex items-center gap-1 text-xs text-white/80 bg-black/40 backdrop-blur-sm px-2 py-1 rounded-full">
          <Clock size={10} /> {item.prepTime}m
        </div>
      </div>

      {/* Content */}
      <div className="p-4">
        <div className="flex items-start justify-between gap-2 mb-1">
          <h3 className="font-display font-semibold text-white leading-tight line-clamp-1">{item.name}</h3>
          {item.ratings?.count > 0 && (
            <div className="flex items-center gap-1 text-xs text-yellow-400 flex-shrink-0">
              <Star size={11} fill="currentColor" />
              <span>{item.ratings.average.toFixed(1)}</span>
            </div>
          )}
        </div>
        <p className="text-white/50 text-xs line-clamp-2 mb-3">{item.description}</p>

        <div className="flex items-center justify-between">
          <div>
            <span className="font-display font-bold text-brand-400 text-lg">${item.price.toFixed(2)}</span>
            {item.discount?.percentage > 0 && (
              <span className="text-white/30 text-xs line-through ml-2">${(item.price / (1 - item.discount.percentage / 100)).toFixed(2)}</span>
            )}
          </div>
          <motion.button whileTap={{ scale: 0.9 }} onClick={handleAddToCart}
            className={`w-9 h-9 rounded-xl flex items-center justify-center transition-all ${adding ? 'bg-green-500' : 'bg-brand-500 hover:bg-brand-600 hover:shadow-glow-sm'}`}>
            <Plus size={18} className="text-white" />
          </motion.button>
        </div>
      </div>
    </motion.div>
  );
}
