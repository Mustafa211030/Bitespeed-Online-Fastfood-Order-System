import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Zap, Clock, Star, Shield } from 'lucide-react';
import { useGetTrendingQuery, useGetFeaturedQuery } from '../../store/slices/menuSlice';
import MenuItemCard from '../../components/customer/MenuItemCard';
import QuickViewModal from '../../components/customer/QuickViewModal';

const HERO_IMAGES = [
  'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=800',
  'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=800',
  'https://images.unsplash.com/photo-1571091718767-18b5b1457add?w=800',
];

const CATEGORIES_PREVIEW = [
  { name: 'Burgers', emoji: '🍔', color: 'from-orange-500/20 to-red-500/10' },
  { name: 'Pizza', emoji: '🍕', color: 'from-yellow-500/20 to-orange-500/10' },
  { name: 'Wings', emoji: '🍗', color: 'from-red-500/20 to-pink-500/10' },
  { name: 'Drinks', emoji: '🧋', color: 'from-blue-500/20 to-purple-500/10' },
  { name: 'Desserts', emoji: '🍰', color: 'from-pink-500/20 to-rose-500/10' },
  { name: 'Asian', emoji: '🍜', color: 'from-emerald-500/20 to-teal-500/10' },
];

export default function HomePage() {
  const navigate = useNavigate();
  const { data: trendingData, isLoading: loadingTrending } = useGetTrendingQuery();
  const { data: featuredData, isLoading: loadingFeatured } = useGetFeaturedQuery();

  const trending = trendingData?.data?.items || [];
  const featured = featuredData?.data?.items || [];

  return (
    <div className="pt-16">
      <QuickViewModal />

      {/* Hero Section */}
      <section className="relative min-h-[90vh] flex items-center overflow-hidden bg-hero-gradient">
        {/* Background blur orbs */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute -top-40 -right-40 w-96 h-96 rounded-full bg-brand-500/20 blur-3xl" />
          <div className="absolute -bottom-40 -left-40 w-96 h-96 rounded-full bg-orange-600/10 blur-3xl" />
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid lg:grid-cols-2 gap-12 items-center py-20">
          <motion.div initial={{ opacity: 0, x: -40 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.7 }}>
            <div className="badge-brand mb-6 w-fit"><Zap size={12} /> Lightning-fast delivery</div>
            <h1 className="font-display text-5xl sm:text-6xl lg:text-7xl font-black text-white leading-tight mb-6">
              Fast Food,<br />
              <span className="text-gradient">Faster</span> Delivery
            </h1>
            <p className="text-white/60 text-lg mb-8 max-w-lg">
              Crave-worthy burgers, crispy wings, sizzling pizza — delivered hot to your door in under 45 minutes.
            </p>
            <div className="flex flex-wrap gap-4">
              <button onClick={() => navigate('/menu')} className="btn-brand flex items-center gap-2 text-base px-8 py-4">
                Order Now <ArrowRight size={18} />
              </button>
              <button onClick={() => navigate('/menu?featured=true')} className="btn-outline text-base px-8 py-4">
                See Deals
              </button>
            </div>

            {/* Stats */}
            <div className="flex gap-8 mt-10">
              {[['4.9★', 'Rating'], ['45min', 'Avg. Delivery'], ['10k+', 'Happy Customers']].map(([v, l]) => (
                <div key={l}>
                  <p className="font-display font-black text-2xl text-brand-400">{v}</p>
                  <p className="text-white/40 text-xs">{l}</p>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Hero images collage */}
          <motion.div initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.7, delay: 0.2 }}
            className="relative hidden lg:block">
            <div className="relative w-full aspect-square max-w-lg ml-auto">
              <motion.div animate={{ y: [-10, 10, -10] }} transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
                className="absolute top-0 right-0 w-3/4 h-3/4 rounded-3xl overflow-hidden shadow-glow border border-white/10">
                <img src={HERO_IMAGES[0]} alt="Burger" className="w-full h-full object-cover" />
              </motion.div>
              <motion.div animate={{ y: [10, -10, 10] }} transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut' }}
                className="absolute bottom-0 left-0 w-2/3 h-2/3 rounded-3xl overflow-hidden shadow-card border border-white/10">
                <img src={HERO_IMAGES[1]} alt="Pizza" className="w-full h-full object-cover" />
              </motion.div>
              {/* Floating badges */}
              <motion.div animate={{ y: [-5, 5, -5] }} transition={{ duration: 4, repeat: Infinity }}
                className="absolute top-8 left-4 glass-card px-4 py-2 flex items-center gap-2">
                <Star size={14} className="text-yellow-400" fill="currentColor" />
                <span className="text-sm font-medium text-white">4.9 / 5 stars</span>
              </motion.div>
              <motion.div animate={{ y: [5, -5, 5] }} transition={{ duration: 5, repeat: Infinity }}
                className="absolute bottom-8 right-4 glass-card px-4 py-2 flex items-center gap-2">
                <Clock size={14} className="text-brand-400" />
                <span className="text-sm font-medium text-white">Under 45 min</span>
              </motion.div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Category Quick-Nav */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
          className="grid grid-cols-3 sm:grid-cols-6 gap-3">
          {CATEGORIES_PREVIEW.map((cat, i) => (
            <motion.button key={cat.name} initial={{ opacity: 0, scale: 0.9 }} whileInView={{ opacity: 1, scale: 1 }}
              transition={{ delay: i * 0.06 }} viewport={{ once: true }}
              onClick={() => navigate(`/menu?category=${encodeURIComponent(cat.name)}`)}
              className={`glass-card-hover bg-gradient-to-br ${cat.color} p-4 flex flex-col items-center gap-2 group`}>
              <span className="text-3xl group-hover:scale-125 transition-transform">{cat.emoji}</span>
              <span className="text-xs text-white/70 font-medium">{cat.name}</span>
            </motion.button>
          ))}
        </motion.div>
      </section>

      {/* Promo Banner */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-16">
        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
          className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-brand-600 to-orange-500 p-8 sm:p-12">
          <div className="absolute inset-0 bg-noise opacity-30" />
          <div className="absolute right-0 top-0 bottom-0 w-1/3 bg-gradient-to-l from-black/20 to-transparent" />
          <div className="relative z-10 max-w-lg">
            <div className="badge bg-white/20 text-white border-white/30 mb-4 w-fit">Limited Time 🔥</div>
            <h2 className="font-display text-3xl sm:text-4xl font-black text-white mb-3">Get 20% Off<br />Your First Order!</h2>
            <p className="text-white/80 mb-6">Use code <span className="font-mono font-bold bg-white/20 px-2 py-0.5 rounded">WELCOME20</span> at checkout</p>
            <button onClick={() => navigate('/menu')} className="bg-white text-brand-600 font-bold px-6 py-3 rounded-xl hover:bg-white/90 transition-colors">
              Claim Offer
            </button>
          </div>
        </motion.div>
      </section>

      {/* Trending Items */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-16">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="font-display text-3xl font-bold text-white flex items-center gap-2"><Zap className="text-brand-400" size={24} /> Trending Now</h2>
            <p className="text-white/50 mt-1">Most ordered this week</p>
          </div>
          <button onClick={() => navigate('/menu')} className="btn-ghost flex items-center gap-1 text-brand-400">View all <ArrowRight size={15} /></button>
        </div>

        {loadingTrending ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[...Array(4)].map((_, i) => <div key={i} className="skeleton h-64 rounded-2xl" />)}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {trending.slice(0, 8).map((item, i) => <MenuItemCard key={item._id} item={item} index={i} />)}
          </div>
        )}
      </section>

      {/* Features strip */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-20">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {[
            { icon: <Zap className="text-brand-400" size={28} />, title: 'Lightning Fast', desc: 'Most orders delivered in under 45 minutes' },
            { icon: <Star className="text-yellow-400" size={28} />, title: 'Top Quality', desc: 'Fresh ingredients, bold flavours every time' },
            { icon: <Shield className="text-green-400" size={28} />, title: 'Safe & Secure', desc: 'Encrypted payments, zero data sharing' },
          ].map(f => (
            <div key={f.title} className="glass-card p-6 flex items-start gap-4">
              {f.icon}
              <div>
                <h3 className="font-display font-semibold text-white mb-1">{f.title}</h3>
                <p className="text-white/50 text-sm">{f.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
