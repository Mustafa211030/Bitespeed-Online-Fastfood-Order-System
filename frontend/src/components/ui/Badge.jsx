const VARIANTS = {
  brand:   'bg-brand-500/20 text-brand-400 border-brand-500/30',
  green:   'bg-green-500/20 text-green-400 border-green-500/30',
  red:     'bg-red-500/20 text-red-400 border-red-500/30',
  yellow:  'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
  blue:    'bg-blue-500/20 text-blue-400 border-blue-500/30',
  purple:  'bg-purple-500/20 text-purple-400 border-purple-500/30',
  orange:  'bg-orange-500/20 text-orange-400 border-orange-500/30',
  gray:    'bg-gray-500/20 text-gray-400 border-gray-500/30',
  default: 'bg-white/10 text-white/60 border-white/15',
};

export default function Badge({ children, variant = 'default', icon: Icon, className = '' }) {
  return (
    <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold border ${VARIANTS[variant]} ${className}`}>
      {Icon && <Icon size={10} />}
      {children}
    </span>
  );
}
