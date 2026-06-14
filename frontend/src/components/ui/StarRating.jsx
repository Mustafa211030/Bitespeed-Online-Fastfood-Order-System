import { useState } from 'react';
import { Star } from 'lucide-react';

/** Display-only star rating */
export function StarDisplay({ value = 0, count, size = 14, className = '' }) {
  return (
    <div className={`flex items-center gap-1 ${className}`}>
      <div className="flex gap-0.5">
        {[1, 2, 3, 4, 5].map((n) => (
          <Star
            key={n}
            size={size}
            className={n <= Math.round(value) ? 'text-yellow-400 fill-yellow-400' : 'text-white/20'}
          />
        ))}
      </div>
      {count !== undefined && (
        <span className="text-white/40 text-xs">({count})</span>
      )}
    </div>
  );
}

/** Interactive star rating input */
export function StarInput({ value = 0, onChange, size = 24, className = '' }) {
  const [hover, setHover] = useState(0);
  const display = hover || value;

  return (
    <div className={`flex gap-1 ${className}`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type="button"
          onClick={() => onChange?.(n)}
          onMouseEnter={() => setHover(n)}
          onMouseLeave={() => setHover(0)}
          className="transition-transform hover:scale-110 active:scale-95"
        >
          <Star
            size={size}
            className={n <= display ? 'text-yellow-400 fill-yellow-400' : 'text-white/20'}
          />
        </button>
      ))}
    </div>
  );
}
