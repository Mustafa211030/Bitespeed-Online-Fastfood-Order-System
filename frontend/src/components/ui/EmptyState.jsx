import { motion } from 'framer-motion';

export default function EmptyState({
  icon: Icon,
  emoji,
  title = 'Nothing here yet',
  description,
  action,
  actionLabel,
  className = '',
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className={`flex flex-col items-center justify-center py-20 text-center ${className}`}
    >
      {emoji && <span className="text-6xl mb-4">{emoji}</span>}
      {Icon && !emoji && (
        <div className="w-20 h-20 rounded-2xl bg-white/5 flex items-center justify-center mb-4">
          <Icon size={40} className="text-white/20" strokeWidth={1.2} />
        </div>
      )}
      <p className="font-display text-xl font-semibold text-white/50 mb-2">{title}</p>
      {description && <p className="text-white/30 text-sm max-w-xs">{description}</p>}
      {action && actionLabel && (
        <button onClick={action} className="btn-brand mt-6 text-sm px-6 py-2.5">
          {actionLabel}
        </button>
      )}
    </motion.div>
  );
}
