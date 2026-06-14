import { motion } from 'framer-motion';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';

/**
 * @param {object}  props
 * @param {React.ElementType} props.icon
 * @param {string}  props.label
 * @param {string|number} props.value
 * @param {string}  [props.sub]
 * @param {number}  [props.change]   - % change vs previous period (positive = up)
 * @param {string}  [props.iconBg]   - Tailwind bg class
 * @param {number}  [props.delay]
 */
export default function StatsCard({ icon: Icon, label, value, sub, change, iconBg = 'bg-brand-500', delay = 0 }) {
  const hasTrend = change !== undefined && change !== null;
  const isUp     = change > 0;
  const isFlat   = change === 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay }}
      className="glass-card p-5"
    >
      <div className="flex items-start justify-between mb-4">
        <div className={`w-11 h-11 rounded-xl ${iconBg} flex items-center justify-center flex-shrink-0`}>
          <Icon size={20} className="text-white" />
        </div>
        {hasTrend && (
          <div className={`flex items-center gap-1 text-xs font-medium px-2 py-1 rounded-lg
            ${isFlat ? 'text-white/40 bg-white/5'
              : isUp  ? 'text-green-400 bg-green-500/10'
              :          'text-red-400 bg-red-500/10'}`}
          >
            {isFlat ? <Minus size={11} /> : isUp ? <TrendingUp size={11} /> : <TrendingDown size={11} />}
            {Math.abs(change).toFixed(1)}%
          </div>
        )}
      </div>

      <p className="text-white/50 text-sm">{label}</p>
      <p className="font-display font-black text-2xl text-white mt-0.5">{value}</p>
      {sub && <p className="text-xs text-white/30 mt-1">{sub}</p>}
    </motion.div>
  );
}
