import { useRef } from 'react';
import { motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, Zap } from 'lucide-react';
import { useGetTrendingQuery } from '../../store/slices/menuSlice';
import MenuItemCard from './MenuItemCard';
import { MenuCardSkeleton } from '../ui/Skeleton';

export default function TrendingSlider() {
  const { data, isLoading } = useGetTrendingQuery();
  const items = data?.data?.items || [];
  const scrollRef = useRef(null);

  const scroll = (dir) => {
    const el = scrollRef.current;
    if (!el) return;
    el.scrollBy({ left: dir * 300, behavior: 'smooth' });
  };

  return (
    <section className="py-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6 px-1">
        <div className="flex items-center gap-2">
          <Zap size={22} className="text-brand-400" />
          <h2 className="font-display text-2xl font-bold text-white">Trending Now</h2>
        </div>
        <div className="flex gap-1">
          <button
            onClick={() => scroll(-1)}
            className="w-8 h-8 rounded-xl bg-white/5 hover:bg-white/10 flex items-center justify-center text-white/50 hover:text-white transition-all"
          >
            <ChevronLeft size={16} />
          </button>
          <button
            onClick={() => scroll(1)}
            className="w-8 h-8 rounded-xl bg-white/5 hover:bg-white/10 flex items-center justify-center text-white/50 hover:text-white transition-all"
          >
            <ChevronRight size={16} />
          </button>
        </div>
      </div>

      {/* Scroll container */}
      <div
        ref={scrollRef}
        className="flex gap-4 overflow-x-auto scrollbar-thin pb-2 -mx-4 px-4 scroll-smooth"
        style={{ scrollSnapType: 'x mandatory' }}
      >
        {isLoading
          ? [...Array(5)].map((_, i) => (
              <div key={i} className="flex-shrink-0 w-64" style={{ scrollSnapAlign: 'start' }}>
                <MenuCardSkeleton />
              </div>
            ))
          : items.map((item, i) => (
              <div key={item._id} className="flex-shrink-0 w-64" style={{ scrollSnapAlign: 'start' }}>
                <MenuItemCard item={item} index={i} />
              </div>
            ))
        }
      </div>
    </section>
  );
}
