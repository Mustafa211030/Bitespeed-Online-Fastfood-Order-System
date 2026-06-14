import { useState } from 'react';
import { motion } from 'framer-motion';
import { User, MapPin, Lock, Plus, Trash2, Star, Save, Loader2 } from 'lucide-react';
import { useSelector } from 'react-redux';
import { useDispatch } from 'react-redux';
import toast from 'react-hot-toast';
import { selectCurrentUser, setCredentials } from '../../store/slices/authSlice';
import { useUpdatePasswordMutation } from '../../store/slices/authSlice';
import { apiSlice } from '../../store/slices/apiSlice';

const userApiExtended = apiSlice.injectEndpoints({
  endpoints: (b) => ({
    updateProfile: b.mutation({ query: (d) => ({ url: '/users/profile', method: 'PATCH', body: d }), invalidatesTags: ['User'] }),
    addAddress: b.mutation({ query: (d) => ({ url: '/users/addresses', method: 'POST', body: d }), invalidatesTags: ['User'] }),
    deleteAddress: b.mutation({ query: (id) => ({ url: `/users/addresses/${id}`, method: 'DELETE' }), invalidatesTags: ['User'] }),
  }),
  overrideExisting: false,
});

const TABS = [
  { id: 'profile', label: 'Profile', icon: User },
  { id: 'addresses', label: 'Addresses', icon: MapPin },
  { id: 'security', label: 'Security', icon: Lock },
];

export default function DashboardPage() {
  const dispatch = useDispatch();
  const user = useSelector(selectCurrentUser);
  const [tab, setTab] = useState('profile');

  // Profile
  const [profileForm, setProfileForm] = useState({ name: user?.name || '', phone: user?.phone || '' });
  const [updateProfile, { isLoading: savingProfile }] = userApiExtended.useUpdateProfileMutation();

  const saveProfile = async () => {
    try {
      const res = await updateProfile(profileForm).unwrap();
      dispatch(setCredentials({ ...user, ...res.data.user }));
      toast.success('Profile updated!');
    } catch (err) { toast.error(err?.data?.message || 'Update failed'); }
  };

  // Addresses
  const [newAddr, setNewAddr] = useState({ label: 'Home', street: '', city: '', state: '', zipCode: '', country: 'US', isDefault: false });
  const [showAddrForm, setShowAddrForm] = useState(false);
  const [addAddress, { isLoading: addingAddr }] = userApiExtended.useAddAddressMutation();
  const [deleteAddress] = userApiExtended.useDeleteAddressMutation();

  const saveAddress = async () => {
    if (!newAddr.street || !newAddr.city || !newAddr.state || !newAddr.zipCode) { toast.error('Fill all required fields'); return; }
    try {
      const res = await addAddress(newAddr).unwrap();
      dispatch(setCredentials({ ...user, addresses: res.data.addresses }));
      setNewAddr({ label: 'Home', street: '', city: '', state: '', zipCode: '', country: 'US', isDefault: false });
      setShowAddrForm(false);
      toast.success('Address saved!');
    } catch (err) { toast.error(err?.data?.message || 'Failed'); }
  };

  const removeAddress = async (addrId) => {
    try {
      const res = await deleteAddress(addrId).unwrap();
      dispatch(setCredentials({ ...user, addresses: res.data.addresses }));
      toast.success('Address removed');
    } catch (err) { toast.error(err?.data?.message || 'Failed'); }
  };

  // Security
  const [pwForm, setPwForm] = useState({ currentPassword: '', newPassword: '' });
  const [updatePassword, { isLoading: changingPw }] = useUpdatePasswordMutation();

  const changePassword = async () => {
    if (!pwForm.currentPassword || !pwForm.newPassword) { toast.error('Fill both fields'); return; }
    if (pwForm.newPassword.length < 8) { toast.error('New password must be 8+ characters'); return; }
    try {
      await updatePassword(pwForm).unwrap();
      setPwForm({ currentPassword: '', newPassword: '' });
      toast.success('Password changed!');
    } catch (err) { toast.error(err?.data?.message || 'Failed'); }
  };

  return (
    <div className="min-h-screen pt-24 pb-20 bg-dark-900">
      <div className="max-w-4xl mx-auto px-4 sm:px-6">
        {/* Header */}
        <div className="flex items-center gap-4 mb-8">
          <div className="w-16 h-16 rounded-2xl bg-brand-500/20 border border-brand-500/30 flex items-center justify-center text-brand-400 text-2xl font-black font-display">
            {user?.name?.[0]?.toUpperCase()}
          </div>
          <div>
            <h1 className="font-display text-2xl font-black text-white">{user?.name}</h1>
            <p className="text-white/40 text-sm">{user?.email}</p>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-1 glass-card p-1 mb-6 w-fit">
          {TABS.map(({ id, label, icon: Icon }) => (
            <button key={id} onClick={() => setTab(id)}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all ${tab === id ? 'bg-brand-500 text-white shadow-glow-sm' : 'text-white/50 hover:text-white'}`}>
              <Icon size={14} />{label}
            </button>
          ))}
        </div>

        {/* Profile Tab */}
        {tab === 'profile' && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="glass-card p-6 max-w-lg space-y-4">
            <h2 className="font-display font-bold text-white mb-2">Personal Information</h2>
            <div>
              <label className="text-xs text-white/40 uppercase tracking-wider mb-1 block">Full Name</label>
              <input value={profileForm.name} onChange={e => setProfileForm(p => ({ ...p, name: e.target.value }))} className="input-glass" />
            </div>
            <div>
              <label className="text-xs text-white/40 uppercase tracking-wider mb-1 block">Phone</label>
              <input value={profileForm.phone} onChange={e => setProfileForm(p => ({ ...p, phone: e.target.value }))} placeholder="+1 555 123 4567" className="input-glass" />
            </div>
            <div>
              <label className="text-xs text-white/40 uppercase tracking-wider mb-1 block">Email (read-only)</label>
              <input value={user?.email} readOnly className="input-glass opacity-50 cursor-not-allowed" />
            </div>
            <button onClick={saveProfile} disabled={savingProfile} className="btn-brand flex items-center gap-2">
              {savingProfile ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
              Save Changes
            </button>
          </motion.div>
        )}

        {/* Addresses Tab */}
        {tab === 'addresses' && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-4 max-w-lg">
            {(user?.addresses || []).length === 0 && !showAddrForm && (
              <div className="glass-card p-8 text-center text-white/30">
                <MapPin size={40} strokeWidth={1} className="mx-auto mb-3" />
                <p>No saved addresses yet</p>
              </div>
            )}
            {(user?.addresses || []).map((addr) => (
              <div key={addr._id} className="glass-card p-4 flex items-start justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-semibold text-white text-sm">{addr.label}</span>
                    {addr.isDefault && <span className="badge-brand text-xs">Default</span>}
                  </div>
                  <p className="text-white/50 text-sm">{addr.street}</p>
                  <p className="text-white/40 text-xs">{addr.city}, {addr.state} {addr.zipCode}</p>
                </div>
                <button onClick={() => removeAddress(addr._id)} className="text-white/30 hover:text-red-400 transition-colors mt-1">
                  <Trash2 size={15} />
                </button>
              </div>
            ))}

            {showAddrForm && (
              <div className="glass-card p-5 space-y-3">
                <h3 className="font-display font-semibold text-white text-sm mb-3">New Address</h3>
                <div className="grid grid-cols-2 gap-3">
                  <input value={newAddr.label} onChange={e => setNewAddr(p => ({ ...p, label: e.target.value }))} placeholder="Label (Home/Work)" className="input-glass text-sm" />
                  <label className="flex items-center gap-2 text-white/50 text-sm cursor-pointer">
                    <input type="checkbox" checked={newAddr.isDefault} onChange={e => setNewAddr(p => ({ ...p, isDefault: e.target.checked }))} className="accent-brand-500" />
                    Set as default
                  </label>
                </div>
                <input value={newAddr.street} onChange={e => setNewAddr(p => ({ ...p, street: e.target.value }))} placeholder="Street *" className="input-glass text-sm" />
                <div className="grid grid-cols-2 gap-3">
                  <input value={newAddr.city} onChange={e => setNewAddr(p => ({ ...p, city: e.target.value }))} placeholder="City *" className="input-glass text-sm" />
                  <input value={newAddr.state} onChange={e => setNewAddr(p => ({ ...p, state: e.target.value }))} placeholder="State *" className="input-glass text-sm" />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <input value={newAddr.zipCode} onChange={e => setNewAddr(p => ({ ...p, zipCode: e.target.value }))} placeholder="ZIP *" className="input-glass text-sm" />
                  <input value={newAddr.country} onChange={e => setNewAddr(p => ({ ...p, country: e.target.value }))} placeholder="Country" className="input-glass text-sm" />
                </div>
                <div className="flex gap-2 pt-1">
                  <button onClick={saveAddress} disabled={addingAddr} className="btn-brand text-sm px-4 py-2">
                    {addingAddr ? 'Saving…' : 'Save'}
                  </button>
                  <button onClick={() => setShowAddrForm(false)} className="btn-ghost text-sm">Cancel</button>
                </div>
              </div>
            )}

            {!showAddrForm && (
              <button onClick={() => setShowAddrForm(true)} className="btn-outline flex items-center gap-2 text-sm">
                <Plus size={15} /> Add New Address
              </button>
            )}
          </motion.div>
        )}

        {/* Security Tab */}
        {tab === 'security' && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="glass-card p-6 max-w-lg space-y-4">
            <h2 className="font-display font-bold text-white mb-2">Change Password</h2>
            <div>
              <label className="text-xs text-white/40 uppercase tracking-wider mb-1 block">Current Password</label>
              <input type="password" value={pwForm.currentPassword} onChange={e => setPwForm(p => ({ ...p, currentPassword: e.target.value }))} className="input-glass" />
            </div>
            <div>
              <label className="text-xs text-white/40 uppercase tracking-wider mb-1 block">New Password</label>
              <input type="password" value={pwForm.newPassword} onChange={e => setPwForm(p => ({ ...p, newPassword: e.target.value }))} placeholder="Min 8 characters" className="input-glass" />
            </div>
            <button onClick={changePassword} disabled={changingPw} className="btn-brand flex items-center gap-2">
              {changingPw ? <Loader2 size={16} className="animate-spin" /> : <Lock size={16} />}
              Update Password
            </button>
          </motion.div>
        )}
      </div>
    </div>
  );
}
