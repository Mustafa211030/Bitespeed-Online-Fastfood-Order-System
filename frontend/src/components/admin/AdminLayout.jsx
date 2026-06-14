import { useState } from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { LayoutDashboard, ClipboardList, UtensilsCrossed, Users, Star, Menu, X, ChefHat, LogOut, Bell } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';

const NAV = [
  { path: '/admin',         label: 'Dashboard',  icon: LayoutDashboard, end: true },
  { path: '/admin/orders',  label: 'Orders',     icon: ClipboardList },
  { path: '/admin/menu',    label: 'Menu',       icon: UtensilsCrossed },
  { path: '/admin/users',   label: 'Customers',  icon: Users },
  { path: '/admin/reviews', label: 'Reviews',    icon: Star },
];

export default function AdminLayout() {
  const { logout, user } = useAuth();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const SidebarContent = ({ mobile = false }) => (
    <div className={`flex flex-col h-full ${mobile ? 'p-4' : 'p-4'}`}>
      {/* Logo */}
      <div className={`flex items-center gap-3 px-2 mb-8 ${collapsed && !mobile ? 'justify-center' : ''}`}>
        <div className="w-9 h-9 rounded-xl bg-brand-500 flex items-center justify-center shadow-glow-sm flex-shrink-0">
          <ChefHat size={18} className="text-white" />
        </div>
        {(!collapsed || mobile) && (
          <div>
            <p className="font-display font-bold text-white text-sm">BiteSpeed</p>
            <p className="text-brand-400 text-xs font-medium">Admin Panel</p>
          </div>
        )}
      </div>

      {/* Nav */}
      <nav className="flex-1 space-y-1">
        {NAV.map(({ path, label, icon: Icon, end }) => (
          <NavLink
            key={path} to={path} end={end}
            onClick={() => setMobileOpen(false)}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-150
               ${isActive ? 'bg-brand-500/20 text-brand-400 border border-brand-500/20' : 'text-white/50 hover:text-white hover:bg-white/5'}
               ${collapsed && !mobile ? 'justify-center' : ''}`
            }
          >
            <Icon size={17} className="flex-shrink-0" />
            {(!collapsed || mobile) && <span>{label}</span>}
          </NavLink>
        ))}
      </nav>

      {/* User + logout */}
      <div className={`border-t border-white/10 pt-4 mt-4 ${collapsed && !mobile ? 'flex justify-center' : ''}`}>
        {(!collapsed || mobile) && (
          <div className="flex items-center gap-3 px-2 mb-3">
            <div className="w-8 h-8 rounded-full bg-brand-500/20 flex items-center justify-center text-brand-400 font-bold text-sm">
              {user?.name?.[0]}
            </div>
            <div className="min-w-0">
              <p className="text-white text-xs font-medium truncate">{user?.name}</p>
              <p className="text-white/30 text-xs truncate">{user?.email}</p>
            </div>
          </div>
        )}
        <button onClick={logout} className={`flex items-center gap-2 text-red-400/70 hover:text-red-400 text-sm transition-colors py-2 px-3 rounded-xl hover:bg-red-500/10 w-full ${collapsed && !mobile ? 'justify-center' : ''}`}>
          <LogOut size={15} />
          {(!collapsed || mobile) && 'Logout'}
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex h-screen bg-dark-900 overflow-hidden">
      {/* Desktop sidebar */}
      <motion.aside
        animate={{ width: collapsed ? 72 : 220 }}
        transition={{ duration: 0.25, ease: 'easeInOut' }}
        className="hidden lg:flex flex-col border-r border-white/5 bg-dark-800 flex-shrink-0 overflow-hidden"
      >
        <SidebarContent />
      </motion.aside>

      {/* Mobile sidebar */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/60 z-40 lg:hidden" onClick={() => setMobileOpen(false)} />
            <motion.aside initial={{ x: '-100%' }} animate={{ x: 0 }} exit={{ x: '-100%' }}
              transition={{ type: 'spring', damping: 30 }}
              className="fixed left-0 top-0 bottom-0 w-64 bg-dark-800 border-r border-white/10 z-50 lg:hidden flex flex-col">
              <button onClick={() => setMobileOpen(false)} className="absolute top-4 right-4 btn-ghost p-1.5"><X size={16} /></button>
              <SidebarContent mobile />
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Main area */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top bar */}
        <header className="h-14 border-b border-white/5 bg-dark-800/80 backdrop-blur-sm flex items-center justify-between px-4 sm:px-6 flex-shrink-0">
          <div className="flex items-center gap-3">
            <button onClick={() => setMobileOpen(true)} className="lg:hidden btn-ghost p-1.5"><Menu size={18} /></button>
            <button onClick={() => setCollapsed(!collapsed)} className="hidden lg:block btn-ghost p-1.5 text-white/40 hover:text-white">
              <Menu size={18} />
            </button>
          </div>
          <div className="flex items-center gap-3">
            <button className="btn-ghost p-2 relative text-white/40 hover:text-white">
              <Bell size={17} />
            </button>
            <div className="w-8 h-8 rounded-full bg-brand-500/20 flex items-center justify-center text-brand-400 font-bold text-sm">
              {user?.name?.[0]}
            </div>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
