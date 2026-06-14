import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Pencil, Trash2, ToggleLeft, ToggleRight, Search, X, Loader2, Image } from 'lucide-react';
import toast from 'react-hot-toast';
import {
  useGetMenuQuery,
  useCreateMenuItemMutation,
  useUpdateMenuItemMutation,
  useDeleteMenuItemMutation,
  useToggleAvailabilityMutation,
} from '../../store/slices/menuSlice';

const CATEGORIES = [
  'Burgers & Sandwiches', 'Fried Chicken & Meats', 'Pizzas & Baked Items',
  'Fries, Sides & Snacks', 'Asian-Inspired Fast Food', 'Mexican / Tex-Mex',
  'Salads & Wraps', 'Desserts', 'Fast Food Drinks',
];

const EMPTY_FORM = {
  name: '', description: '', price: '', category: '', subCategory: '',
  imageURL: '', prepTime: 15, calories: '', isAvailable: true, isFeatured: false, isTrending: false, tags: '',
};

function MenuItemModal({ item, onClose, onSave, saving }) {
  const [form, setForm] = useState(item ? {
    ...item,
    price: item.price.toString(),
    calories: item.calories?.toString() || '',
    prepTime: item.prepTime?.toString() || '15',
    tags: item.tags?.join(', ') || '',
  } : { ...EMPTY_FORM });

  const set = (k, v) => setForm(p => ({ ...p, [k]: v }));

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.name || !form.price || !form.category || !form.description) { toast.error('Fill all required fields'); return; }
    onSave({
      ...form,
      price: parseFloat(form.price),
      calories: form.calories ? parseInt(form.calories) : undefined,
      prepTime: parseInt(form.prepTime) || 15,
      tags: form.tags ? form.tags.split(',').map(t => t.trim()).filter(Boolean) : [],
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <motion.div initial={{ opacity: 0, scale: 0.95, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }}
        className="relative w-full max-w-xl glass-card p-6 max-h-[90vh] overflow-y-auto scrollbar-thin">
        <div className="flex justify-between items-center mb-5">
          <h2 className="font-display font-bold text-white">{item ? 'Edit Item' : 'Add Menu Item'}</h2>
          <button onClick={onClose} className="btn-ghost p-1.5"><X size={16} /></button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-3">
          <input value={form.name} onChange={e => set('name', e.target.value)} placeholder="Item name *" className="input-glass" required />
          <textarea value={form.description} onChange={e => set('description', e.target.value)} placeholder="Description *" rows={3} className="input-glass resize-none" required />
          <div className="grid grid-cols-2 gap-3">
            <input type="number" step="0.01" value={form.price} onChange={e => set('price', e.target.value)} placeholder="Price ($) *" className="input-glass" required />
            <select value={form.category} onChange={e => set('category', e.target.value)} className="input-glass" required>
              <option value="">Category *</option>
              {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <input value={form.subCategory} onChange={e => set('subCategory', e.target.value)} placeholder="Sub-category" className="input-glass" />
            <input value={form.imageURL} onChange={e => set('imageURL', e.target.value)} placeholder="Image URL" className="input-glass" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <input type="number" value={form.prepTime} onChange={e => set('prepTime', e.target.value)} placeholder="Prep time (mins)" className="input-glass" />
            <input type="number" value={form.calories} onChange={e => set('calories', e.target.value)} placeholder="Calories" className="input-glass" />
          </div>
          <input value={form.tags} onChange={e => set('tags', e.target.value)} placeholder="Tags (comma-separated: burger, beef, spicy)" className="input-glass" />
          <div className="flex gap-6 pt-1">
            {[['isAvailable', 'Available'], ['isFeatured', 'Featured'], ['isTrending', 'Trending']].map(([k, l]) => (
              <label key={k} className="flex items-center gap-2 text-sm text-white/70 cursor-pointer">
                <input type="checkbox" checked={form[k]} onChange={e => set(k, e.target.checked)} className="accent-brand-500 w-4 h-4" />
                {l}
              </label>
            ))}
          </div>
          <div className="flex gap-3 pt-2">
            <button type="submit" disabled={saving} className="btn-brand flex-1 flex items-center justify-center gap-2">
              {saving ? <Loader2 size={15} className="animate-spin" /> : null}
              {saving ? 'Saving…' : item ? 'Update Item' : 'Create Item'}
            </button>
            <button type="button" onClick={onClose} className="btn-ghost px-5">Cancel</button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}

export default function AdminMenuPage() {
  const [search, setSearch] = useState('');
  const [filterCat, setFilterCat] = useState('');
  const [page, setPage] = useState(1);
  const [modalItem, setModalItem] = useState(null); // null = closed, {} = new, {item} = edit
  const [modalOpen, setModalOpen] = useState(false);

  const { data, isLoading } = useGetMenuQuery({ ...(filterCat && { category: filterCat }), ...(search && { search }), page, limit: 12, available: undefined });
  const [createItem, { isLoading: creating }] = useCreateMenuItemMutation();
  const [updateItem, { isLoading: updating }] = useUpdateMenuItemMutation();
  const [deleteItem] = useDeleteMenuItemMutation();
  const [toggleAvail] = useToggleAvailabilityMutation();

  const items = data?.data?.items || [];
  const totalPages = data?.data?.pages || 1;

  const openCreate = () => { setModalItem(null); setModalOpen(true); };
  const openEdit = (item) => { setModalItem(item); setModalOpen(true); };
  const closeModal = () => setModalOpen(false);

  const handleSave = async (formData) => {
    try {
      if (modalItem) {
        await updateItem({ id: modalItem._id, ...formData }).unwrap();
        toast.success('Item updated!');
      } else {
        await createItem(formData).unwrap();
        toast.success('Item created!');
      }
      closeModal();
    } catch (err) {
      toast.error(err?.data?.message || 'Save failed');
    }
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Delete "${name}"?`)) return;
    try {
      await deleteItem(id).unwrap();
      toast.success('Item deleted');
    } catch (err) { toast.error(err?.data?.message || 'Delete failed'); }
  };

  const handleToggle = async (id) => {
    try {
      await toggleAvail(id).unwrap();
      toast.success('Availability updated');
    } catch (err) { toast.error(err?.data?.message || 'Failed'); }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-black text-white">Menu Management</h1>
          <p className="text-white/40 text-sm">{data?.data?.total || 0} items total</p>
        </div>
        <button onClick={openCreate} className="btn-brand flex items-center gap-2">
          <Plus size={16} /> Add Item
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3">
        <div className="relative">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/30" />
          <input value={search} onChange={e => { setSearch(e.target.value); setPage(1); }} placeholder="Search items…" className="input-glass pl-9 h-9 w-48 text-sm" />
        </div>
        <select value={filterCat} onChange={e => { setFilterCat(e.target.value); setPage(1); }} className="input-glass h-9 text-sm w-44">
          <option value="">All categories</option>
          {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
        </select>
      </div>

      {/* Table */}
      <div className="glass-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-white/10">
                <th className="text-left text-xs text-white/40 uppercase tracking-wider px-4 py-3">Item</th>
                <th className="text-left text-xs text-white/40 uppercase tracking-wider px-4 py-3 hidden sm:table-cell">Category</th>
                <th className="text-left text-xs text-white/40 uppercase tracking-wider px-4 py-3">Price</th>
                <th className="text-left text-xs text-white/40 uppercase tracking-wider px-4 py-3 hidden md:table-cell">Rating</th>
                <th className="text-left text-xs text-white/40 uppercase tracking-wider px-4 py-3">Status</th>
                <th className="text-right text-xs text-white/40 uppercase tracking-wider px-4 py-3">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {isLoading ? (
                [...Array(6)].map((_, i) => (
                  <tr key={i}><td colSpan={6} className="px-4 py-3"><div className="skeleton h-8 rounded-lg" /></td></tr>
                ))
              ) : items.map(item => (
                <motion.tr key={item._id} initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                  className="hover:bg-white/3 transition-colors">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      {item.imageURL ? (
                        <img src={item.imageURL} alt={item.name} className="w-10 h-10 rounded-lg object-cover flex-shrink-0" />
                      ) : (
                        <div className="w-10 h-10 rounded-lg bg-white/5 flex items-center justify-center flex-shrink-0">
                          <Image size={16} className="text-white/20" />
                        </div>
                      )}
                      <div>
                        <p className="text-white text-sm font-medium">{item.name}</p>
                        <p className="text-white/30 text-xs truncate max-w-[160px]">{item.description}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 hidden sm:table-cell">
                    <span className="text-white/60 text-xs">{item.category}</span>
                  </td>
                  <td className="px-4 py-3">
                    <span className="text-brand-400 font-semibold text-sm">${item.price.toFixed(2)}</span>
                  </td>
                  <td className="px-4 py-3 hidden md:table-cell">
                    <span className="text-white/60 text-xs">
                      {item.ratings?.count > 0 ? `⭐ ${item.ratings.average.toFixed(1)} (${item.ratings.count})` : '—'}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <button onClick={() => handleToggle(item._id)} className="flex items-center gap-1.5 text-xs transition-colors">
                      {item.isAvailable
                        ? <><ToggleRight size={18} className="text-green-400" /><span className="text-green-400">Live</span></>
                        : <><ToggleLeft size={18} className="text-white/30" /><span className="text-white/30">Off</span></>
                      }
                    </button>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="flex items-center justify-end gap-1">
                      <button onClick={() => openEdit(item)} className="btn-ghost p-1.5 text-white/40 hover:text-white">
                        <Pencil size={14} />
                      </button>
                      <button onClick={() => handleDelete(item._id, item.name)} className="btn-ghost p-1.5 text-white/40 hover:text-red-400">
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
          {!isLoading && items.length === 0 && (
            <div className="text-center py-12 text-white/30">
              <p className="text-lg">No items found</p>
            </div>
          )}
        </div>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex justify-center gap-2">
          <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1} className="btn-ghost text-sm disabled:opacity-30">← Prev</button>
          <span className="text-white/40 text-sm self-center">Page {page} / {totalPages}</span>
          <button onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages} className="btn-ghost text-sm disabled:opacity-30">Next →</button>
        </div>
      )}

      {/* Modal */}
      <AnimatePresence>
        {modalOpen && (
          <MenuItemModal
            item={modalItem}
            onClose={closeModal}
            onSave={handleSave}
            saving={creating || updating}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
