import { useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { motion, AnimatePresence } from 'framer-motion';
import { ShoppingCart, Search, User, Menu, X, ChefHat, LogOut, LayoutDashboard, ClipboardList } from 'lucide-react';
import { selectCartCount, toggleCart } from '../../store/slices/cartSlice';
import { selectCurrentUser, selectIsAuthenticated } from '../../store/slices/authSlice';
import { setAuthModal } from '../../store/slices/uiSlice';
import { useAuth } from '../../hooks/useAuth';
import { useSearchMenuQuery } from '../../store/slices/menuSlice';

export default function Navbar() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const cartCount = useSelector(selectCartCount);
  const user = useSelector(selectCurrentUser);
  const isAuthenticated = useSelector(selectIsAuthenticated);
  const { logout } = useAuth();

  const [scrolled, setScrolled] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const searchRef = useRef(null);

  const { data: searchResults } = useSearchMenuQuery(searchQuery, { skip: searchQuery.length < 2 });

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => { setMobileOpen(false); }, [location.pathname]);

  const navLinks = [
    { label: 'Menu', path: '/menu' },
    { label: 'Deals', path: '/menu?featured=true' },
  ];

  return (
    <header className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${scrolled ? 'bg-dark-900/95 backdrop-blur-xl border-b border-white/5 shadow-card' : 'bg-transparent'}`}>
      <nav className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 group">
            <div className="w-9 h-9 rounded-xl bg-brand-500 flex items-center justify-center shadow-glow-sm group-hover:shadow-glow transition-all">
              <ChefHat size={20} className="text-white" />
            </div>
            <span className="font-display font-bold text-xl text-white">Bite<span className="text-gradient">Speed</span></span>
          </Link>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-1">
            {navLinks.map(l => (
              <Link key={l.path} to={l.path}
                className={`px-4 py-2 rounded-lg font-medium text-sm transition-all duration-200 ${location.pathname === l.path ? 'bg-brand-500/20 text-brand-400' : 'text-white/70 hover:text-white hover:bg-white/5'}`}>
                {l.label}
              </Link>
            ))}
          </div>

          {/* Right Actions */}
          <div className="flex items-center gap-2">
            {/* Search */}
            <div className="relative" ref={searchRef}>
              <button onClick={() => setSearchOpen(!searchOpen)} className="btn-ghost p-2">
                <Search size={18} />
              </button>
              <AnimatePresence>
                {searchOpen && (
                  <motion.div initial={{ opacity: 0, scale: 0.95, y: -8 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95 }}
                    className="absolute right-0 top-12 w-80 glass-card p-3 shadow-glass">
                    <input autoFocus value={searchQuery} onChange={e => setSearchQuery(e.target.value)}
                      placeholder="Search menu…" className="input-glass text-sm" />
                    {searchResults?.data?.items?.length > 0 && (
                      <div className="mt-2 space-y-1 max-h-64 overflow-y-auto scrollbar-thin">
                        {searchResults.data.items.map(item => (
                          <button key={item._id} onClick={() => { navigate('/menu'); setSearchOpen(false); setSearchQuery(''); }}
                            className="w-full flex items-center gap-3 p-2 rounded-lg hover:bg-white/5 transition-colors text-left">
                            <img src={item.imageURL} alt={item.name} className="w-10 h-10 rounded-lg object-cover" />
                            <div>
                              <p className="text-sm font-medium text-white">{item.name}</p>
                              <p className="text-xs text-white/50">${item.price.toFixed(2)}</p>
                            </div>
                          </button>
                        ))}
                      </div>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Cart */}
            <button onClick={() => dispatch(toggleCart())} className="btn-ghost p-2 relative">
              <ShoppingCart size={18} />
              {cartCount > 0 && (
                <motion.span key={cartCount} initial={{ scale: 0 }} animate={{ scale: 1 }}
                  className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-brand-500 text-white text-xs flex items-center justify-center font-bold">
                  {cartCount}
                </motion.span>
              )}
            </button>

            {/* User */}
            {isAuthenticated ? (
              <div className="relative">
                <button onClick={() => setUserMenuOpen(!userMenuOpen)}
                  className="flex items-center gap-2 btn-ghost px-3 py-1.5">
                  <div className="w-7 h-7 rounded-full bg-brand-500/30 flex items-center justify-center text-brand-400 text-sm font-bold">
                    {user?.name?.[0]?.toUpperCase()}
                  </div>
                  <span className="hidden sm:block text-sm text-white/80">{user?.name?.split(' ')[0]}</span>
                </button>
                <AnimatePresence>
                  {userMenuOpen && (
                    <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                      className="absolute right-0 top-12 w-48 glass-card py-1 shadow-glass">
                      {user?.role === 'admin' && (
                        <Link to="/admin" onClick={() => setUserMenuOpen(false)} className="flex items-center gap-2 px-4 py-2 text-sm text-white/80 hover:text-white hover:bg-white/5">
                          <LayoutDashboard size={15} /> Admin Panel
                        </Link>
                      )}
                      <Link to="/dashboard" onClick={() => setUserMenuOpen(false)} className="flex items-center gap-2 px-4 py-2 text-sm text-white/80 hover:text-white hover:bg-white/5">
                        <User size={15} /> Profile
                      </Link>
                      <Link to="/orders" onClick={() => setUserMenuOpen(false)} className="flex items-center gap-2 px-4 py-2 text-sm text-white/80 hover:text-white hover:bg-white/5">
                        <ClipboardList size={15} /> Orders
                      </Link>
                      <hr className="border-white/10 my-1" />
                      <button onClick={() => { logout(); setUserMenuOpen(false); }} className="w-full flex items-center gap-2 px-4 py-2 text-sm text-red-400 hover:bg-white/5">
                        <LogOut size={15} /> Logout
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ) : (
              <button onClick={() => dispatch(setAuthModal('login'))} className="btn-brand px-4 py-2 text-sm hidden sm:flex">
                Sign In
              </button>
            )}

            {/* Mobile menu toggle */}
            <button onClick={() => setMobileOpen(!mobileOpen)} className="btn-ghost p-2 md:hidden">
              {mobileOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        <AnimatePresence>
          {mobileOpen && (
            <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}
              className="md:hidden border-t border-white/5 py-4 space-y-1">
              {navLinks.map(l => (
                <Link key={l.path} to={l.path} className="block px-4 py-3 rounded-lg text-white/70 hover:text-white hover:bg-white/5 font-medium">
                  {l.label}
                </Link>
              ))}
              {!isAuthenticated && (
                <button onClick={() => { dispatch(setAuthModal('login')); setMobileOpen(false); }}
                  className="btn-brand w-full mt-2">Sign In</button>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </nav>
    </header>
  );
}
