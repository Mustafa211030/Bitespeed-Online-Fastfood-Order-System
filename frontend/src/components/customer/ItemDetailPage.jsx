import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, Plus, Minus, ShoppingCart, Clock, Flame, Star } from 'lucide-react';
import { useGetMenuItemQuery } from '../../store/slices/menuSlice';
import { useGetOrderQuery } from '../../store/slices/orderSlice';
import { StarDisplay } from '../ui/StarRating';
import ReviewCard from './ReviewCard';
import ReviewForm from './ReviewForm';
import { useCart } from '../../hooks/useCart';
import { useSelector } from 'react-redux';
import { selectIsAuthenticated } from '../../store/slices/authSlice';

export default function ItemDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { add } = useCart();
  const isAuthenticated = useSelector(selectIsAuthenticated);

  const [quantity, setQuantity] = useState(1);
  const [selections, setSelections] = useState({});
  const [showReviewForm, setShowReviewForm] = useState(false);

  const { data, isLoading } = useGetMenuItemQuery(id);
  const item = data?.data?.item;

  if (isLoading) {
    return (
      <div className="min-h-screen pt-24 pb-20 bg-dark-900">
        <div className="max-w-4xl mx-auto px-4">
          <div className="skeleton h-80 rounded-3xl mb-6" />
          <div className="skeleton h-8 w-2/3 mb-3" />
          <div className="skeleton h-4 w-full mb-2" />
          <div className="skeleton h-4 w-3/4" />
        </div>
      </div>
    );
  }

  if (!item) return null;

  const totalModifier = Object.values(selections).reduce((s, o) => s + (o?.priceModifier || 0), 0);
  const totalPrice = (item.price + totalModifier) * quantity;

  const handleAdd = () => {
    const missing = item.customizationOptions?.filter(o => o.required && !selections[o.name]);
    if (missing?.length) {
      return;
    }
    add(item, quantity, selections);
    navigate(-1);
  };

  return (
    <div className="min-h-screen pt-20 pb-20 bg-dark-900">
      <div className="max-w-4xl mx-auto px-4 sm:px-6">
        {/* Back */}
        <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-white/50 hover:text-white text-sm mb-6 transition-colors mt-4">
          <ArrowLeft size={16} /> Back to menu
        </button>

        <div className="grid md:grid-cols-2 gap-8 mb-10">
          {/* Image */}
          <div className="relative h-72 md:h-auto rounded-3xl overflow-hidden">
            <img src={item.imageURL} alt={item.name} className="w-full h-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-dark-900/60 to-transparent" />
            {item.isTrending && (
              <span className="absolute top-4 left-4 badge-brand">🔥 Trending</span>
            )}
          </div>

          {/* Info */}
          <div className="flex flex-col">
            <div className="mb-1 text-white/40 text-sm">{item.category}</div>
            <h1 className="font-display text-3xl font-black text-white mb-2">{item.name}</h1>

            <div className="flex items-center gap-4 mb-4 text-sm text-white/50">
              {item.ratings?.count > 0 && (
                <StarDisplay value={item.ratings.average} count={item.ratings.count} size={14} />
              )}
              <span className="flex items-center gap-1"><Clock size={13} /> {item.prepTime} min</span>
              {item.calories && <span className="flex items-center gap-1"><Flame size={13} /> {item.calories} cal</span>}
            </div>

            <p className="text-white/60 text-sm leading-relaxed mb-6">{item.description}</p>

            {/* Customizations */}
            {item.customizationOptions?.map(opt => (
              <div key={opt.name} className="mb-5">
                <p className="font-medium text-white text-sm mb-2">
                  {opt.name}
                  {opt.required && <span className="text-red-400 text-xs ml-1">*required</span>}
                </p>
                <div className="flex flex-wrap gap-2">
                  {opt.options.map(o => (
                    <button
                      key={o.label}
                      onClick={() => setSelections(p => ({ ...p, [opt.name]: o }))}
                      className={`px-3 py-1.5 rounded-xl text-sm border transition-all
                        ${selections[opt.name]?.label === o.label
                          ? 'border-brand-500 bg-brand-500/20 text-brand-400'
                          : 'border-white/10 text-white/60 hover:border-white/30'}`}
                    >
                      {o.label}
                      {o.priceModifier > 0 && <span className="text-xs text-white/30 ml-1">+${o.priceModifier.toFixed(2)}</span>}
                    </button>
                  ))}
                </div>
              </div>
            ))}

            {/* Quantity + Add */}
            <div className="flex items-center gap-4 mt-auto">
              <div className="flex items-center gap-3">
                <button onClick={() => setQuantity(q => Math.max(1, q - 1))}
                  className="w-9 h-9 rounded-xl bg-white/10 hover:bg-white/20 flex items-center justify-center">
                  <Minus size={14} />
                </button>
                <span className="text-white font-bold w-5 text-center">{quantity}</span>
                <button onClick={() => setQuantity(q => q + 1)}
                  className="w-9 h-9 rounded-xl bg-white/10 hover:bg-white/20 flex items-center justify-center">
                  <Plus size={14} />
                </button>
              </div>
              <button onClick={handleAdd} className="btn-brand flex-1 flex items-center justify-center gap-2">
                <ShoppingCart size={16} />
                Add to Cart · ${totalPrice.toFixed(2)}
              </button>
            </div>
          </div>
        </div>

        {/* Reviews section */}
        <div className="border-t border-white/10 pt-8">
          <div className="flex items-center justify-between mb-6">
            <h2 className="font-display text-2xl font-bold text-white">
              Reviews {item.ratings?.count > 0 && <span className="text-brand-400">({item.ratings.count})</span>}
            </h2>
            {isAuthenticated && (
              <button onClick={() => setShowReviewForm(v => !v)} className="btn-outline text-sm px-4 py-2">
                {showReviewForm ? 'Cancel' : 'Write Review'}
              </button>
            )}
          </div>

          {showReviewForm && (
            <div className="mb-6">
              <ReviewForm menuItemId={id} onSuccess={() => setShowReviewForm(false)} />
            </div>
          )}

          {item.reviews?.length > 0 ? (
            <div className="space-y-4">
              {item.reviews.map((review, i) => (
                <ReviewCard key={review._id} review={review} index={i} />
              ))}
            </div>
          ) : (
            <div className="text-center py-12 text-white/30">
              <Star size={40} strokeWidth={1} className="mx-auto mb-3" />
              <p>No reviews yet. Be the first!</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
