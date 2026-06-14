import { useState } from 'react';
import { motion } from 'framer-motion';
import { Search, UserCheck, UserX, Users } from 'lucide-react';
import toast from 'react-hot-toast';
import { apiSlice } from '../../store/slices/apiSlice';

const adminUserApi = apiSlice.injectEndpoints({
  endpoints: (b) => ({
    getAdminUsers: b.query({ query: (p) => ({ url: '/admin/users', params: p }), providesTags: ['User'] }),
    toggleUserStatus: b.mutation({ query: (id) => ({ url: `/admin/users/${id}/status`, method: 'PATCH' }), invalidatesTags: ['User'] }),
  }),
  overrideExisting: false,
});

export default function AdminUsersPage() {
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const { data, isLoading } = adminUserApi.useGetAdminUsersQuery({ page, limit: 20, ...(search && { search }) });
  const [toggleStatus] = adminUserApi.useToggleUserStatusMutation();

  const users = data?.data?.users || [];
  const total = data?.data?.total || 0;

  const handleToggle = async (id, name, isActive) => {
    if (!window.confirm(`${isActive ? 'Deactivate' : 'Activate'} user "${name}"?`)) return;
    try {
      await toggleStatus(id).unwrap();
      toast.success(`User ${isActive ? 'deactivated' : 'activated'}`);
    } catch (err) { toast.error(err?.data?.message || 'Failed'); }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-black text-white flex items-center gap-2">
            <Users size={24} className="text-brand-400" /> Customers
          </h1>
          <p className="text-white/40 text-sm">{total} registered customers</p>
        </div>
        <div className="relative">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/30" />
          <input value={search} onChange={e => { setSearch(e.target.value); setPage(1); }} placeholder="Search users…" className="input-glass pl-9 h-9 w-52 text-sm" />
        </div>
      </div>

      <div className="glass-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-white/10">
                {['Customer', 'Email', 'Phone', 'Joined', 'Status', 'Action'].map(h => (
                  <th key={h} className="text-left text-xs text-white/40 uppercase tracking-wider px-4 py-3">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {isLoading ? (
                [...Array(8)].map((_, i) => (
                  <tr key={i}><td colSpan={6} className="px-4 py-3"><div className="skeleton h-8 rounded-lg" /></td></tr>
                ))
              ) : users.map((u, i) => (
                <motion.tr key={u._id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.02 }}
                  className="hover:bg-white/3 transition-colors">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-brand-500/20 flex items-center justify-center text-brand-400 font-bold text-sm flex-shrink-0">
                        {u.name?.[0]?.toUpperCase()}
                      </div>
                      <span className="text-white text-sm font-medium">{u.name}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-white/60 text-sm">{u.email}</td>
                  <td className="px-4 py-3 text-white/40 text-sm">{u.phone || '—'}</td>
                  <td className="px-4 py-3 text-white/40 text-xs">
                    {new Date(u.createdAt).toLocaleDateString()}
                  </td>
                  <td className="px-4 py-3">
                    <span className={`badge border ${u.isActive ? 'badge-green' : 'bg-red-500/20 text-red-400 border-red-500/30'}`}>
                      {u.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <button
                      onClick={() => handleToggle(u._id, u.name, u.isActive)}
                      className={`flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg border transition-all
                        ${u.isActive
                          ? 'border-red-500/30 text-red-400 hover:bg-red-500/10'
                          : 'border-green-500/30 text-green-400 hover:bg-green-500/10'}`}
                    >
                      {u.isActive ? <><UserX size={13} /> Deactivate</> : <><UserCheck size={13} /> Activate</>}
                    </button>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
          {!isLoading && users.length === 0 && (
            <div className="text-center py-12 text-white/30">No users found</div>
          )}
        </div>
      </div>

      {(data?.data?.total || 0) > 20 && (
        <div className="flex justify-center gap-2">
          <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1} className="btn-ghost text-sm disabled:opacity-30">← Prev</button>
          <span className="text-white/40 text-sm self-center">Page {page}</span>
          <button onClick={() => setPage(p => p + 1)} disabled={users.length < 20} className="btn-ghost text-sm disabled:opacity-30">Next →</button>
        </div>
      )}
    </div>
  );
}
