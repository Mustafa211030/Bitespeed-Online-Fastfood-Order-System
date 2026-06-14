import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ClipboardList, Eye, RotateCcw, ChevronDown, ChevronUp } from 'lucide-react';
import { useGetMyOrdersQuery, useReorderMutation } from '../../store/slices/orderSlice';
import toast from 'react-hot-toast';

const STATUS_COLORS = {
  pending_payment: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
  payment_failed:  'bg-red-500/20 text-red-400 border-red-500/30',
  placed:          'bg-blue-500/20 text-blue-400 border-blue-500/30',
  preparing:       'bg-orange-500/20 text-orange-400 border-orange-500/30',
  out_for_delivery:'bg-purple-500/20 text-purple-400 border-purple-500/30',
  delivered:       'bg-green-500/20 text-green-400 border-green-500/30',
  cancelled:       'bg-gray-500/20 text-gray-400 border-gray-500/30',
};

const STATUS_LABELS = {
  pending_payment: 'Pending Payment',
  payment_failed:  'Payment Failed',
  placed:          'Order Placed',
  preparing:       'Preparing',
  out_for_delivery:'Out for Delivery',
  delivered:       'Delivered',
  cancelled:       'Cancelled',
};

function OrderCard({ order, index }) {
  const navigate = useNavigate();
  const [expanded, setExpanded] = useState(false);
  const [reorder, { isLoading }] = useReorderMutation();

  const handleReorder = async () => {
    try {
      await reorder(order._id).unwrap();
      toast.success('Items added — checkout to confirm!');
      navigate('/checkout');
    } catch (err) {
      toast.error(err?.data?.message || 'Reorder failed');
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
      className="glass-card overflow-hidden"
    >
      {/* Header */}
      <div className="p-4 sm:p-5 flex items-start justify-between gap-4">
        <div className="flex-1 min-w-0">
          <div className="flex flex-wrap items-center gap-2 mb-1">
            <p className="font-mono font-bold text-brand-400">{order.orderNumber}</p>
            <span className={`badge border ${STATUS_COLORS[order.status] || 'bg-white/10 text-white/50'}`}>
              {STATUS_LABELS[order.status] || order.status}
            </span>
          </div>
          <p className="text-white/40 text-xs">
            {new Date(order.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
          </p>
          <p className="text-white/60 text-sm mt-1">
            {order.items.length} item{order.items.length !== 1 ? 's' : ''} · <span className="text-brand-400 font-semibold">${order.pricing.total.toFixed(2)}</span>
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-2 flex-shrink-0">
          {['placed', 'preparing', 'out_for_delivery'].includes(order.status) && (
            <button onClick={() => navigate(`/orders/${order._id}/track`)} className="btn-brand text-xs px-3 py-1.5 flex items-center gap-1">
              <Eye size={12} /> Track
            </button>
          )}
          {order.status === 'delivered' && (
            <button onClick={handleReorder} disabled={isLoading} className="btn-outline text-xs px-3 py-1.5 flex items-center gap-1">
              <RotateCcw size={12} /> {isLoading ? '…' : 'Reorder'}
            </button>
          )}
          <button onClick={() => setExpanded(!expanded)} className="btn-ghost p-1.5 text-white/40">
            {expanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
          </button>
        </div>
      </div>

      {/* Expanded items */}
      {expanded && (
        <motion.div
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: 'auto', opacity: 1 }}
          exit={{ height: 0, opacity: 0 }}
          className="border-t border-white/10 p-4 sm:p-5"
        >
          <div className="space-y-2 mb-4">
            {order.items.map((item) => (
              <div key={item._id} className="flex justify-between text-sm">
                <span className="text-white/70">{item.name} <span className="text-white/30">×{item.quantity}</span></span>
                <span className="text-white/60">${item.itemTotal.toFixed(2)}</span>
              </div>
            ))}
          </div>
          <div className="border-t border-white/5 pt-3 space-y-1 text-xs text-white/40">
            <div className="flex justify-between"><span>Subtotal</span><span>${order.pricing.subtotal.toFixed(2)}</span></div>
            <div className="flex justify-between"><span>Tax</span><span>${order.pricing.tax.toFixed(2)}</span></div>
            <div className="flex justify-between"><span>Delivery</span><span>{order.pricing.deliveryFee === 0 ? 'FREE' : `$${order.pricing.deliveryFee.toFixed(2)}`}</span></div>
            {order.pricing.discount > 0 && <div className="flex justify-between text-green-400"><span>Discount</span><span>-${order.pricing.discount.toFixed(2)}</span></div>}
            <div className="flex justify-between text-white font-semibold text-sm pt-1 border-t border-white/5 mt-1">
              <span>Total</span><span className="text-brand-400">${order.pricing.total.toFixed(2)}</span>
            </div>
          </div>
          <p className="text-xs text-white/30 mt-3">
            📍 {order.deliveryAddress.street}, {order.deliveryAddress.city}
          </p>
          {order.specialInstructions && (
            <p className="text-xs text-white/30 mt-1 italic">Note: {order.specialInstructions}</p>
          )}
        </motion.div>
      )}
    </motion.div>
  );
}

export default function OrderHistoryPage() {
  const [page, setPage] = useState(1);
  const { data, isLoading } = useGetMyOrdersQuery({ page, limit: 10 });

  const orders = data?.data?.orders || [];
  const totalPages = data?.data?.pages || 1;

  return (
    <div className="min-h-screen pt-24 pb-20 bg-dark-900">
      <div className="max-w-3xl mx-auto px-4 sm:px-6">
        <div className="flex items-center gap-3 mb-8">
          <ClipboardList size={28} className="text-brand-400" />
          <div>
            <h1 className="font-display text-3xl font-black text-white">Order History</h1>
            <p className="text-white/40 text-sm">{data?.data?.total || 0} total orders</p>
          </div>
        </div>

        {isLoading ? (
          <div className="space-y-4">
            {[...Array(4)].map((_, i) => <div key={i} className="skeleton h-24 rounded-2xl" />)}
          </div>
        ) : orders.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-24 text-white/30 gap-4">
            <ClipboardList size={64} strokeWidth={1} />
            <p className="font-display text-xl">No orders yet</p>
            <button onClick={() => window.location.href = '/menu'} className="btn-brand">Start Ordering</button>
          </div>
        ) : (
          <div className="space-y-4">
            {orders.map((order, i) => <OrderCard key={order._id} order={order} index={i} />)}
          </div>
        )}

        {totalPages > 1 && (
          <div className="flex justify-center gap-2 mt-8">
            <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1} className="btn-ghost disabled:opacity-30">← Prev</button>
            <span className="text-white/40 text-sm self-center">Page {page} of {totalPages}</span>
            <button onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages} className="btn-ghost disabled:opacity-30">Next →</button>
          </div>
        )}
      </div>
    </div>
  );
}
