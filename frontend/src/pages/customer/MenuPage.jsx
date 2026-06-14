import { useState, useEffect, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, SlidersHorizontal, X, ChevronDown } from 'lucide-react';
import { useGetMenuQuery } from '../../store/slices/menuSlice';
import MenuItemCard from '../../components/customer/MenuItemCard';
import QuickViewModal from '../../components/customer/QuickViewModal';

const CATEGORIES = [
  { label: 'All', emoji: '🍽️' },
  { label: 'Burgers & Sandwiches', emoji: '🍔' },
  { label: 'Fried Chicken & Meats', emoji: '🍗' },
  { label: 'Pizzas & Baked Items', emoji: '🍕' },
  { label: 'Fries, Sides & Snacks', emoji: '🍟' },
  { label: 'Asian-Inspired Fast Food', emoji: '🍜' },
  { label: 'Mexican / Tex-Mex', emoji: '🌮' },
  { label: 'Salads & Wraps', emoji: '🥗' },
  { label: 'Desserts', emoji: '🍰' },
  { label: 'Fast Food Drinks', emoji: '🧋' },
];

const SORT_OPTIONS = [
  { value: '-orderCount', label: 'Most Popular' },
  { value: '-ratings.average', label: 'Top Rated' },
  { value: 'price', label: 'Price: Low to High' },
  { value: '-price', label: 'Price: High to Low' },
  { value: '-createdAt', label: 'Newest' },
];

export default function MenuPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState(searchParams.get('category') || '');
  const [sort, setSort] = useState('-orderCount');
  const [page, setPage] = useState(1);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const categoryRefs = useRef({});
  const debounceTimer = useRef(null);

  // Debounce search
  useEffect(() => {
    clearTimeout(debounceTimer.current);
    debounceTimer.current = setTimeout(() => setDebouncedSearch(search), 350);
    return () => clearTimeout(debounceTimer.current);
  }, [search]);

  const queryParams = {
    ...(selectedCategory && { category: selectedCategory }),
    ...(debouncedSearch && { search: debouncedSearch }),
    sort,
    page,
    limit: 12,
  };

  const { data, isLoading, isFetching } = useGetMenuQuery(queryParams);
  const items = data?.data?.items || [];
  const totalPages = data?.data?.pages || 1;

  const selectCategory = (cat) => {
    setSelectedCategory(cat === 'All' ? '' : cat);
    setPage(1);
    setSidebarOpen(false);
    if (cat !== 'All') {
      setSearchParams({ category: cat });
    } else {
      setSearchParams({});
    }
  };

  return (
    <div className="min-h-screen pt-20 bg-dark-900">
      <QuickViewModal />

      {/* Page Header */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="font-display text-4xl font-black text-white mb-2">
            Our <span className="text-gradient">Menu</span>
          </h1>
          <p className="text-white/50">
            {data?.data?.total || 0} items across {CATEGORIES.length - 1} categories
          </p>
        </motion.div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-20">
        <div className="flex gap-6">

          {/* ── Sidebar (desktop) ── */}
          <aside className="hidden lg:block w-56 flex-shrink-0">
            <div className="sticky top-24 space-y-1">
              <p className="text-white/30 text-xs font-semibold uppercase tracking-wider px-3 mb-3">Categories</p>
              {CATEGORIES.map((cat) => {
                const active = (cat.label === 'All' && !selectedCategory) || cat.label === selectedCategory;
                return (
                  <button
                    key={cat.label}
                    onClick={() => selectCategory(cat.label)}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-150 text-left
                      ${active ? 'bg-brand-500/20 text-brand-400 border border-brand-500/30' : 'text-white/60 hover:text-white hover:bg-white/5'}`}
                  >
                    <span className="text-base">{cat.emoji}</span>
                    <span className="leading-tight">{cat.label}</span>
                  </button>
                );
              })}
            </div>
          </aside>

          {/* ── Mobile sidebar overlay ── */}
          <AnimatePresence>
            {sidebarOpen && (
              <>
                <motion.div
                  initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                  className="fixed inset-0 bg-black/60 z-40 lg:hidden"
                  onClick={() => setSidebarOpen(false)}
                />
                <motion.div
                  initial={{ x: '-100%' }} animate={{ x: 0 }} exit={{ x: '-100%' }}
                  transition={{ type: 'spring', damping: 30 }}
                  className="fixed left-0 top-0 bottom-0 w-72 bg-dark-800 border-r border-white/10 z-50 p-6 overflow-y-auto"
                >
                  <div className="flex justify-between items-center mb-6">
                    <h3 className="font-display font-bold text-white">Categories</h3>
                    <button onClick={() => setSidebarOpen(false)} className="btn-ghost p-1.5"><X size={16} /></button>
                  </div>
                  <div className="space-y-1">
                    {CATEGORIES.map((cat) => {
                      const active = (cat.label === 'All' && !selectedCategory) || cat.label === selectedCategory;
                      return (
                        <button
                          key={cat.label}
                          onClick={() => selectCategory(cat.label)}
                          className={`w-full flex items-center gap-3 px-3 py-3 rounded-xl text-sm font-medium transition-all text-left
                            ${active ? 'bg-brand-500/20 text-brand-400' : 'text-white/60 hover:text-white hover:bg-white/5'}`}
                        >
                          <span className="text-xl">{cat.emoji}</span>
                          {cat.label}
                        </button>
                      );
                    })}
                  </div>
                </motion.div>
              </>
            )}
          </AnimatePresence>

          {/* ── Main content ── */}
          <div className="flex-1 min-w-0">

            {/* Search + Sort toolbar */}
            <div className="flex gap-3 mb-6">
              <div className="relative flex-1">
                <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-white/30" />
                <input
                  value={search}
                  onChange={(e) => { setSearch(e.target.value); setPage(1); }}
                  placeholder="Search dishes, ingredients…"
                  className="input-glass pl-11 h-11"
                />
                {search && (
                  <button onClick={() => { setSearch(''); setDebouncedSearch(''); }} className="absolute right-3 top-1/2 -translate-y-1/2 text-white/30 hover:text-white">
                    <X size={14} />
                  </button>
                )}
              </div>

              <button onClick={() => setSidebarOpen(true)} className="lg:hidden btn-ghost px-3 h-11 flex items-center gap-2 border border-white/10">
                <SlidersHorizontal size={16} />
              </button>

              <div className="relative hidden sm:block">
                <select
                  value={sort}
                  onChange={(e) => { setSort(e.target.value); setPage(1); }}
                  className="input-glass h-11 pr-10 appearance-none cursor-pointer w-44"
                >
                  {SORT_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
                </select>
                <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-white/40 pointer-events-none" />
              </div>
            </div>

            {/* Active filter chips */}
            {(selectedCategory || debouncedSearch) && (
              <div className="flex flex-wrap gap-2 mb-5">
                {selectedCategory && (
                  <span className="badge-brand flex items-center gap-1.5">
                    {selectedCategory}
                    <button onClick={() => selectCategory('All')}><X size={11} /></button>
                  </span>
                )}
                {debouncedSearch && (
                  <span className="badge bg-white/10 text-white/70 border border-white/15 flex items-center gap-1.5">
                    "{debouncedSearch}"
                    <button onClick={() => { setSearch(''); setDebouncedSearch(''); }}><X size={11} /></button>
                  </span>
                )}
              </div>
            )}

            {/* Grid */}
            {isLoading || isFetching ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
                {[...Array(9)].map((_, i) => <div key={i} className="skeleton h-72 rounded-2xl" />)}
              </div>
            ) : items.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-24 text-white/30 gap-4">
                <span className="text-6xl">🍽️</span>
                <p className="font-display text-xl">No items found</p>
                <button onClick={() => { selectCategory('All'); setSearch(''); }} className="btn-ghost text-brand-400">Clear filters</button>
              </div>
            ) : (
              <motion.div layout className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
                {items.map((item, i) => (
                  <MenuItemCard key={item._id} item={item} index={i} />
                ))}
              </motion.div>
            )}

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex justify-center items-center gap-2 mt-10">
                <button
                  onClick={() => setPage(p => Math.max(1, p - 1))}
                  disabled={page === 1}
                  className="btn-ghost px-4 py-2 disabled:opacity-30"
                >← Prev</button>
                {[...Array(totalPages)].map((_, i) => (
                  <button
                    key={i}
                    onClick={() => setPage(i + 1)}
                    className={`w-9 h-9 rounded-lg text-sm font-medium transition-all
                      ${page === i + 1 ? 'bg-brand-500 text-white' : 'bg-white/5 text-white/60 hover:bg-white/10'}`}
                  >
                    {i + 1}
                  </button>
                ))}
                <button
                  onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                  disabled={page === totalPages}
                  className="btn-ghost px-4 py-2 disabled:opacity-30"
                >Next →</button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
