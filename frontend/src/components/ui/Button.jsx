import { forwardRef } from 'react';
import { motion } from 'framer-motion';
import { Loader2 } from 'lucide-react';

const VARIANTS = {
  primary: 'bg-brand-500 hover:bg-brand-600 text-white hover:shadow-glow',
  outline: 'border border-brand-500 text-brand-400 hover:bg-brand-500 hover:text-white',
  ghost:   'text-white/70 hover:text-white hover:bg-white/10',
  danger:  'bg-red-500/20 border border-red-500/30 text-red-400 hover:bg-red-500/30',
  success: 'bg-green-500/20 border border-green-500/30 text-green-400 hover:bg-green-500/30',
};

const SIZES = {
  xs:  'px-2.5 py-1 text-xs rounded-lg',
  sm:  'px-3 py-1.5 text-sm rounded-lg',
  md:  'px-5 py-2.5 text-sm rounded-xl',
  lg:  'px-7 py-3.5 text-base rounded-xl',
  xl:  'px-9 py-4 text-lg rounded-2xl',
  icon:'w-9 h-9 rounded-xl',
};

const Button = forwardRef(({
  children,
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  fullWidth = false,
  icon: Icon,
  iconPosition = 'left',
  className = '',
  onClick,
  type = 'button',
  ...props
}, ref) => {
  const base = 'inline-flex items-center justify-center gap-2 font-semibold transition-all duration-200 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed disabled:active:scale-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500';

  return (
    <motion.button
      ref={ref}
      type={type}
      disabled={disabled || loading}
      onClick={onClick}
      whileTap={!disabled && !loading ? { scale: 0.97 } : {}}
      className={`${base} ${VARIANTS[variant]} ${SIZES[size]} ${fullWidth ? 'w-full' : ''} ${className}`}
      {...props}
    >
      {loading && <Loader2 size={14} className="animate-spin flex-shrink-0" />}
      {!loading && Icon && iconPosition === 'left' && <Icon size={15} className="flex-shrink-0" />}
      {children}
      {!loading && Icon && iconPosition === 'right' && <Icon size={15} className="flex-shrink-0" />}
    </motion.button>
  );
});

Button.displayName = 'Button';
export default Button;
