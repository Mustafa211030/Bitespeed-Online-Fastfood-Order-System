import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { PROMO_BANNERS } from '../../utils/constants';

export default function PromoBanner() {
  const navigate = useNavigate();
  const [current, setCurrent] = useState(0);

  // Auto-advance every 5 seconds
  useEffect(() => {
    const timer = setInterval(() => setCurrent((c) => (c + 1) % PROMO_BANNERS.length), 5000);
    return () => clearInterval(timer);
  }, []);

  const prev = () => setCurrent((c) => (c - 1 + PROMO_BANNERS.length) % PROMO_BANNERS.length);
  const next = () => setCurrent((c) => (c + 1) % PROMO_BANNERS.length);

  const banner = PROMO_BANNERS[current];

  return (
    <div className="relative overflow-hidden rounded-3xl">
      <AnimatePresence mode="wait">
        <motion.div
          key={banner.id}
          initial={{ opacity: 0, x: 40 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -40 }}
          transition={{ duration: 0.4 }}
          className={`relative bg-gradient-to-r ${banner.gradient} p-8 sm:p-12`}
        >
          {/* Noise overlay */}
          <div className="absolute inset-0 bg-noise opacity-20 rounded-3xl" />

          <div className="relative z-10 max-w-lg">
            <span className="badge bg-white/20 text-white border-white/30 mb-4 inline-flex">
              {banner.badge}
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-black text-white mb-3 leading-tight">
              {banner.headline}
            </h2>
            <p className="text-white/80 mb-6">
              {banner.sub} —{' '}
              <span className="font-mono font-bold bg-white/20 px-2 py-0.5 rounded text-white">
                {banner.code}
              </span>
            </p>
            <button
              onClick={() => navigate('/menu')}
              className="bg-white text-gray-900 font-bold px-6 py-3 rounded-xl hover:bg-white/90 transition-colors flex items-center gap-2 w-fit"
            >
              Order Now <ArrowRight size={16} />
            </button>
          </div>
        </motion.div>
      </AnimatePresence>

      {/* Prev / Next */}
      <button
        onClick={prev}
        className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-black/30 backdrop-blur-sm flex items-center justify-center text-white/80 hover:text-white hover:bg-black/50 transition-all z-20"
      >
        <ChevronLeft size={18} />
      </button>
      <button
        onClick={next}
        className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-black/30 backdrop-blur-sm flex items-center justify-center text-white/80 hover:text-white hover:bg-black/50 transition-all z-20"
      >
        <ChevronRight size={18} />
      </button>

      {/* Dots */}
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-1.5 z-20">
        {PROMO_BANNERS.map((_, i) => (
          <button
            key={i}
            onClick={() => setCurrent(i)}
            className={`h-1.5 rounded-full transition-all ${i === current ? 'w-6 bg-white' : 'w-1.5 bg-white/40'}`}
          />
        ))}
      </div>
    </div>
  );
}
