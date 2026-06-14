import { useRef } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { CATEGORIES } from '../../utils/constants';

export default function CategoryNav({ selected, onSelect }) {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const scrollRef = useRef(null);

  const handleSelect = (cat) => {
    if (onSelect) {
      onSelect(cat.label);
      return;
    }
    navigate(`/menu?category=${encodeURIComponent(cat.label)}`);
  };

  const activeCat = selected || searchParams.get('category') || '';

  return (
    <div
      ref={scrollRef}
      className="flex gap-2 overflow-x-auto scrollbar-thin pb-1 scroll-smooth"
    >
      {/* All */}
      <button
        onClick={() => (onSelect ? onSelect('') : navigate('/menu'))}
        className={`flex-shrink-0 flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-medium transition-all border
          ${!activeCat
            ? 'bg-brand-500 text-white border-brand-500 shadow-glow-sm'
            : 'bg-white/5 text-white/60 border-white/10 hover:border-white/20 hover:text-white'
          }`}
      >
        🍽️ All
      </button>

      {CATEGORIES.map((cat) => {
        const isActive = activeCat === cat.label;
        return (
          <button
            key={cat.id}
            onClick={() => handleSelect(cat)}
            className={`flex-shrink-0 flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-medium transition-all border whitespace-nowrap
              ${isActive
                ? 'bg-brand-500 text-white border-brand-500 shadow-glow-sm'
                : 'bg-white/5 text-white/60 border-white/10 hover:border-white/20 hover:text-white'
              }`}
          >
            <span>{cat.emoji}</span>
            <span>{cat.label}</span>
          </button>
        );
      })}
    </div>
  );
}
