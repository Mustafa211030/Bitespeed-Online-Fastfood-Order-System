import { useState, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { CheckCircle, Clock, ChefHat, Truck, Package, ArrowLeft, Phone } from 'lucide-react';
import { useGetOrderQuery } from '../../store/slices/orderSlice';
import { useOrderTracking } from '../../hooks/useSocket';

const STEPS = [
  { key: 'placed',            label: 'Order Placed',      icon: Package,    desc: 'We received your order' },
  { key: 'preparing',         label: 'Preparing',         icon: ChefHat,    desc: 'Kitchen is cooking your food' },
  { key: 'out_for_delivery',  label: 'Out for Delivery',  icon: Truck,      desc: 'Your food is on the way' },
  { key: 'delivered',         label: 'Delivered',         icon: CheckCircle,desc: 'Enjoy your meal!' },
];

const STATUS_INDEX = { placed: 0, preparing: 1, out_for_delivery: 2, delivered: 3 };

export default function OrderTrackingPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { data, refetch } = useGetOrderQuery(id);
  const [liveStatus, setLiveStatus] = useState(null);

  const onUpdate = useCallback((data) => {
    setLiveStatus(data.status);
    refetch();
  }, [refetch]);

  useOrderTracking(id, onUpdate);

  const order = data?.data?.order;
  const currentStatus = liveStatus || order?.status || 'placed';
  const currentIdx = STATUS_INDEX[currentStatus] ?? 0;

  if (!order) {
    return (
      <div className="min-h-screen pt-24 flex items-center justify-center">
        <div className="skeleton w-full max-w-lg h-96 rounded-2xl" />
      </div>
    );
  }

  const eta = order.estimatedDeliveryTime
    ? new Date(order.estimatedDeliveryTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    : null;

  return (
    <div className="min-h-screen pt-24 pb-20 bg-dark-900">
      <div className="max-w-2xl mx-auto px-4 sm:px-6">
        {/* Back */}
        <button onClick={() => navigate('/orders')} className="flex items-center gap-2 text-white/50 hover:text-white text-sm mb-6 transition-colors">
          <ArrowLeft size={16} /> Back to orders
        </button>

        {/* Header card */}
        <div className="glass-card p-6 mb-6">
          <div className="flex items-start justify-between flex-wrap gap-4">
            <div>
              <p className="text-white/40 text-sm mb-1">Order number</p>
              <p className="font-mono font-bold text-brand-400 text-lg">{order.orderNumber}</p>
            </div>
            <div className="text-right">
              <p className="text-white/40 text-sm mb-1">Total</p>
              <p className="font-display font-bold text-white text-lg">${order.pricing.total.toFixed(2)}</p>
            </div>
          </div>

          {eta && currentStatus !== 'delivered' && (
            <div className="mt-4 flex items-center gap-2 bg-brand-500/10 border border-brand-500/20 rounded-xl px-4 py-3">
              <Clock size={16} className="text-brand-400" />
              <span className="text-sm text-white/80">
                Estimated arrival: <span className="font-bold text-white">{eta}</span>
              </span>
            </div>
          )}
        </div>

        {/* Status tracker */}
        <div className="glass-card p-6 mb-6">
          <h2 className="font-display font-bold text-white mb-8">Live Tracking</h2>

          <div className="relative">
            {/* Progress line */}
            <div className="absolute left-6 top-6 bottom-6 w-0.5 bg-white/10" />
            <motion.div
              className="absolute left-6 top-6 w-0.5 bg-brand-500"
              initial={{ height: 0 }}
              animate={{ height: `${(currentIdx / (STEPS.length - 1)) * 100}%` }}
              transition={{ duration: 0.8, ease: 'easeOut' }}
            />

            <div className="space-y-8">
              {STEPS.map((step, idx) => {
                const Icon = step.icon;
                const done = idx <= currentIdx;
                const active = idx === currentIdx;

                return (
                  <motion.div
                    key={step.key}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: idx * 0.1 }}
                    className="flex items-start gap-5 relative z-10"
                  >
                    {/* Icon bubble */}
                    <div className={`w-12 h-12 rounded-full flex items-center justify-center flex-shrink-0 transition-all duration-500 ${
                      active
                        ? 'bg-brand-500 shadow-glow scale-110'
                        : done
                        ? 'bg-green-500/30 border border-green-500/50'
                        : 'bg-white/5 border border-white/10'
                    }`}>
                      {active ? (
                        <motion.div
                          animate={{ rotate: step.key === 'preparing' ? 360 : 0 }}
                          transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
                        >
                          <Icon size={20} className="text-white" />
                        </motion.div>
                      ) : (
                        <Icon size={20} className={done ? 'text-green-400' : 'text-white/20'} />
                      )}
                    </div>

                    <div className="pt-2">
                      <p className={`font-display font-semibold ${done ? 'text-white' : 'text-white/30'}`}>
                        {step.label}
                        {active && (
                          <motion.span
                            animate={{ opacity: [1, 0, 1] }}
                            transition={{ duration: 1.5, repeat: Infinity }}
                            className="ml-2 text-brand-400 text-sm font-normal"
                          >
                            ● Live
                          </motion.span>
                        )}
                      </p>
                      <p className={`text-sm mt-0.5 ${done ? 'text-white/50' : 'text-white/20'}`}>{step.desc}</p>
                      {done && order.statusHistory?.find(h => h.status === step.key) && (
                        <p className="text-xs text-white/30 mt-1">
                          {new Date(order.statusHistory.find(h => h.status === step.key).timestamp).toLocaleTimeString()}
                        </p>
                      )}
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Order items */}
        <div className="glass-card p-6 mb-6">
          <h3 className="font-display font-semibold text-white mb-4">Items Ordered</h3>
          <div className="space-y-3">
            {order.items.map((item) => (
              <div key={item._id} className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <span className="w-6 h-6 rounded-full bg-brand-500/20 text-brand-400 text-xs flex items-center justify-center font-bold">{item.quantity}</span>
                  <div>
                    <p className="text-sm text-white">{item.name}</p>
                    {item.customizations?.map(c => (
                      <p key={c.name} className="text-xs text-white/30">{c.name}: {c.selectedOption}</p>
                    ))}
                  </div>
                </div>
                <p className="text-sm text-white/60">${item.itemTotal.toFixed(2)}</p>
              </div>
            ))}
          </div>

          <hr className="border-white/10 my-4" />
          <div className="space-y-1 text-sm">
            {[
              ['Subtotal', `$${order.pricing.subtotal.toFixed(2)}`],
              ['Tax', `$${order.pricing.tax.toFixed(2)}`],
              ['Delivery', order.pricing.deliveryFee === 0 ? 'FREE' : `$${order.pricing.deliveryFee.toFixed(2)}`],
              ...(order.pricing.discount > 0 ? [['Coupon', `-$${order.pricing.discount.toFixed(2)}`]] : []),
            ].map(([k, v]) => (
              <div key={k} className="flex justify-between text-white/50">
                <span>{k}</span>
                <span className={v === 'FREE' ? 'text-green-400' : ''}>{v}</span>
              </div>
            ))}
            <div className="flex justify-between font-bold text-white pt-1">
              <span>Total</span>
              <span className="text-brand-400">${order.pricing.total.toFixed(2)}</span>
            </div>
          </div>
        </div>

        {/* Delivery address */}
        <div className="glass-card p-6">
          <h3 className="font-display font-semibold text-white mb-3 flex items-center gap-2">
            <Truck size={16} className="text-brand-400" /> Delivery Address
          </h3>
          <p className="text-white/60 text-sm">
            {order.deliveryAddress.street}, {order.deliveryAddress.city},
            {order.deliveryAddress.state} {order.deliveryAddress.zipCode}
          </p>
          {order.specialInstructions && (
            <p className="text-white/40 text-xs mt-2 italic">Note: {order.specialInstructions}</p>
          )}
        </div>
      </div>
    </div>
  );
}
