import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { RefreshCw, Search, Clock, DollarSign, User } from 'lucide-react';
import toast from 'react-hot-toast';
import { useGetAllOrdersQuery, useUpdateOrderStatusMutation } from '../../store/slices/orderSlice';
import { useAdminOrders } from '../../hooks/useSocket';

const COLUMNS = [
  { key: 'placed',           label: 'New Orders',   color: 'border-blue-500/40',   bg: 'bg-blue-500/10',   dot: 'bg-blue-400' },
  { key: 'preparing',        label: 'Preparing',    color: 'border-orange-500/40', bg: 'bg-orange-500/10', dot: 'bg-orange-400' },
  { key: 'out_for_delivery', label: 'Dispatched',   color: 'border-purple-500/40', bg: 'bg-purple-500/10', dot: 'bg-purple-400' },
  { key: 'delivered',        label: 'Delivered',    color: 'border-green-500/40',  bg: 'bg-green-500/10',  dot: 'bg-green-400' },
];

const NEXT_STATUS = {
  placed: 'preparing',
  preparing: 'out_for_delivery',
  out_for_delivery: 'delivered',
};

function OrderCard({ order, onAdvance, advancing }) {
  const age = Math.round((Date.now() - new Date(order.createdAt)) / 60000);
  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.95, y: 10 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.9 }}
      className="glass-card p-4 space-y-3"
    >
      <div className="flex justify-between items-start">
        <p className="font-mono text-brand-400 text-sm font-bold">{order.orderNumber}</p>
        <span className="text-white/30 text-xs flex items-center gap-1"><Clock size={10} /> {age}m ago</span>
      </div>

      <div className="flex items-center gap-2 text-sm text-white/70">
        <User size={13} />
        <span className="truncate">{order.customer?.name || 'Guest'}</span>
      </div>

      <div className="text-xs text-white/40 space-y-0.5 max-h-20 overflow-y-auto">
        {order.items.map(i => (
          <p key={i._id}>• {i.name} ×{i.quantity}</p>
        ))}
      </div>

      <div className="flex items-center justify-between">
        <span className="flex items-center gap-1 text-brand-400 font-bold text-sm">
          <DollarSign size={13} /> {order.pricing.total.toFixed(2)}
        </span>
        {NEXT_STATUS[order.status] && (
          <button
            onClick={() => onAdvance(order._id, NEXT_STATUS[order.status])}
            disabled={advancing}
            className="text-xs btn-brand px-3 py-1.5 disabled:opacity-50"
          >
            {advancing ? '…' : `→ ${NEXT_STATUS[order.status].replace(/_/g, ' ')}`}
          </button>
        )}
      </div>
    </motion.div>
  );
}

export default function AdminOrdersPage() {
  const [search, setSearch] = useState('');
  const [advancingId, setAdvancingId] = useState(null);
  const { data, isLoading, refetch } = useGetAllOrdersQuery({ limit: 100 });
  const [updateStatus] = useUpdateOrderStatusMutation();

  const onNewOrder = useCallback(() => {
    // Play audio alert
    try { new Audio('/notification.mp3').play().catch(() => {}); } catch {}
    toast('🔔 New order received!', { icon: '🍔', duration: 5000 });
    refetch();
  }, [refetch]);

  const onOrderUpdate = useCallback(() => { refetch(); }, [refetch]);

  useAdminOrders(onNewOrder, onOrderUpdate);

  const orders = (data?.data?.orders || []).filter(o =>
    !search || o.orderNumber?.includes(search.toUpperCase()) || o.customer?.name?.toLowerCase().includes(search.toLowerCase())
  );

  const handleAdvance = async (orderId, status) => {
    setAdvancingId(orderId);
    try {
      await updateStatus({ id: orderId, status }).unwrap();
      toast.success(`Order moved to ${status.replace(/_/g, ' ')}`);
    } catch (err) {
      toast.error(err?.data?.message || 'Update failed');
    } finally {
      setAdvancingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-black text-white">Order Management</h1>
          <p className="text-white/40 text-sm">Drag orders through the pipeline</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="relative">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/30" />
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search orders…" className="input-glass pl-9 h-9 w-48 text-sm" />
          </div>
          <button onClick={refetch} className="btn-ghost p-2"><RefreshCw size={15} /></button>
        </div>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => <div key={i} className="skeleton h-64 rounded-2xl" />)}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {COLUMNS.map(col => {
            const colOrders = orders.filter(o => o.status === col.key);
            return (
              <div key={col.key} className={`rounded-2xl border ${col.color} ${col.bg} p-4 min-h-[400px]`}>
                {/* Column header */}
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <div className={`w-2.5 h-2.5 rounded-full ${col.dot}`} />
                    <h3 className="font-display font-semibold text-white text-sm">{col.label}</h3>
                  </div>
                  <span className="w-6 h-6 rounded-full bg-white/10 text-white/60 text-xs flex items-center justify-center font-bold">
                    {colOrders.length}
                  </span>
                </div>

                {/* Cards */}
                <div className="space-y-3">
                  <AnimatePresence>
                    {colOrders.map(order => (
                      <OrderCard
                        key={order._id}
                        order={order}
                        onAdvance={handleAdvance}
                        advancing={advancingId === order._id}
                      />
                    ))}
                  </AnimatePresence>
                  {colOrders.length === 0 && (
                    <p className="text-white/20 text-xs text-center py-8">No orders</p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
