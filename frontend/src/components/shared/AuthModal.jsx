import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Eye, EyeOff, Mail, Lock, User, Phone } from 'lucide-react';
import { setAuthModal } from '../../store/slices/uiSlice';
import { useAuth } from '../../hooks/useAuth';

export default function AuthModal() {
  const dispatch = useDispatch();
  const mode = useSelector(s => s.ui.authModal);
  const { login, register, isLoggingIn, isRegistering } = useAuth();

  const [form, setForm] = useState({ name: '', email: '', password: '', phone: '' });
  const [showPass, setShowPass] = useState(false);
  const isLogin = mode === 'login';

  const close = () => dispatch(setAuthModal(null));
  const update = (k, v) => setForm(p => ({ ...p, [k]: v }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isLogin) await login({ email: form.email, password: form.password });
    else await register(form);
  };

  return (
    <AnimatePresence>
      {mode && (
        <motion.div className="fixed inset-0 z-[100] flex items-center justify-center p-4"
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={close} />
          <motion.div initial={{ opacity: 0, scale: 0.9, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9 }} className="relative w-full max-w-md glass-card p-8 shadow-glass">
            <button onClick={close} className="absolute top-4 right-4 btn-ghost p-1.5"><X size={18} /></button>

            <div className="text-center mb-8">
              <h2 className="font-display text-2xl font-bold text-white">{isLogin ? 'Welcome Back' : 'Join BiteSpeed'}</h2>
              <p className="text-white/50 mt-1 text-sm">{isLogin ? 'Sign in to your account' : 'Create your free account'}</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {!isLogin && (
                <div className="relative">
                  <User size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-white/30" />
                  <input value={form.name} onChange={e => update('name', e.target.value)}
                    placeholder="Full name" required className="input-glass pl-11" />
                </div>
              )}
              <div className="relative">
                <Mail size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-white/30" />
                <input type="email" value={form.email} onChange={e => update('email', e.target.value)}
                  placeholder="Email address" required className="input-glass pl-11" />
              </div>
              <div className="relative">
                <Lock size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-white/30" />
                <input type={showPass ? 'text' : 'password'} value={form.password} onChange={e => update('password', e.target.value)}
                  placeholder="Password (min 8 chars)" required minLength={8} className="input-glass pl-11 pr-11" />
                <button type="button" onClick={() => setShowPass(!showPass)} className="absolute right-4 top-1/2 -translate-y-1/2 text-white/30 hover:text-white/60">
                  {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              {!isLogin && (
                <div className="relative">
                  <Phone size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-white/30" />
                  <input value={form.phone} onChange={e => update('phone', e.target.value)}
                    placeholder="Phone (optional)" className="input-glass pl-11" />
                </div>
              )}
              <button type="submit" disabled={isLoggingIn || isRegistering} className="btn-brand w-full mt-2">
                {isLoggingIn || isRegistering ? 'Please wait…' : isLogin ? 'Sign In' : 'Create Account'}
              </button>
            </form>

            <p className="text-center text-white/50 text-sm mt-6">
              {isLogin ? "Don't have an account? " : 'Already have an account? '}
              <button onClick={() => dispatch(setAuthModal(isLogin ? 'register' : 'login'))}
                className="text-brand-400 hover:text-brand-300 font-medium">
                {isLogin ? 'Sign Up' : 'Sign In'}
              </button>
            </p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
