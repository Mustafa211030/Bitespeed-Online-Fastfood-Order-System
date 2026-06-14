import { useState } from 'react';
import { motion } from 'framer-motion';
import { TrendingUp, ShoppingBag, Users, DollarSign, RefreshCw } from 'lucide-react';
import {
  AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend,
} from 'recharts';
import { useGetAnalyticsQuery } from '../../store/slices/orderSlice';

const PERIOD_OPTIONS = [
  { value: '7d', label: '7 Days' },
  { value: '30d', label: '30 Days' },
  { value: '90d', label: '90 Days' },
];

const COLORS = ['#f97316', '#fb923c', '#fdba74', '#fed7aa', '#fef3c7', '#fde68a', '#fcd34d'];

const StatCard = ({ icon: Icon, label, value, sub, color, delay }) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay }}
    className="glass-card p-5"
  >
    <div className="flex items-start justify-between mb-3">
      <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${color}`}>
        <Icon size={18} className="text-white" />
      </div>
    </div>
    <p className="text-white/50 text-sm">{label}</p>
    <p className="font-display font-black text-2xl text-white mt-1">{value}</p>
    {sub && <p className="text-xs text-white/30 mt-1">{sub}</p>}
  </motion.div>
);

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="glass-card p-3 text-sm shadow-glass">
      <p className="text-white/60 mb-1">{label}</p>
      {payload.map((p) => (
        <p key={p.name} style={{ color: p.color }} className="font-semibold">
          {p.name}: {typeof p.value === 'number' && p.name.toLowerCase().includes('revenue') ? `$${p.value.toFixed(2)}` : p.value}
        </p>
      ))}
    </div>
  );
};

export default function AdminDashboardPage() {
  const [period, setPeriod] = useState('7d');
  const { data, isLoading, refetch } = useGetAnalyticsQuery({ period });

  const analytics = data?.data;
  const summary = analytics?.summary || {};
  const revenueData = (analytics?.revenue || []).map(d => ({
    date: d._id,
    Revenue: parseFloat(d.revenue?.toFixed(2) || 0),
    Orders: d.orders,
  }));
  const topItems = analytics?.topItems || [];
  const statusData = (analytics?.statusBreakdown || []).map(d => ({
    name: d._id?.replace(/_/g, ' '),
    value: d.count,
  }));
  const hourlyData = (analytics?.hourlyData || []).map(d => ({
    hour: `${d._id}:00`,
    Orders: d.orders,
  }));

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-black text-white">Dashboard</h1>
          <p className="text-white/40 text-sm">Real-time analytics overview</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex gap-1 glass-card p-1">
            {PERIOD_OPTIONS.map(o => (
              <button key={o.value} onClick={() => setPeriod(o.value)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${period === o.value ? 'bg-brand-500 text-white' : 'text-white/50 hover:text-white'}`}>
                {o.label}
              </button>
            ))}
          </div>
          <button onClick={refetch} className="btn-ghost p-2"><RefreshCw size={15} /></button>
        </div>
      </div>

      {/* Stats */}
      {isLoading ? (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => <div key={i} className="skeleton h-28 rounded-2xl" />)}
        </div>
      ) : (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard icon={DollarSign} label="Total Revenue" value={`$${(summary.totalRevenue || 0).toFixed(2)}`} color="bg-brand-500" delay={0} />
          <StatCard icon={ShoppingBag} label="Total Orders" value={summary.totalOrders || 0} color="bg-blue-500" delay={0.05} />
          <StatCard icon={TrendingUp} label="Avg. Order Value" value={`$${(summary.avgOrderValue || 0).toFixed(2)}`} color="bg-purple-500" delay={0.1} />
          <StatCard icon={Users} label="Active Period" value={period} sub="Selected range" color="bg-green-600" delay={0.15} />
        </div>
      )}

      {/* Revenue chart */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="glass-card p-6">
        <h2 className="font-display font-bold text-white mb-6">Revenue & Orders</h2>
        <ResponsiveContainer width="100%" height={260}>
          <AreaChart data={revenueData}>
            <defs>
              <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#f97316" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#f97316" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="ordGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#60a5fa" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#60a5fa" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
            <XAxis dataKey="date" tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 11 }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 11 }} axisLine={false} tickLine={false} />
            <Tooltip content={<CustomTooltip />} />
            <Area type="monotone" dataKey="Revenue" stroke="#f97316" strokeWidth={2} fill="url(#revGrad)" />
            <Area type="monotone" dataKey="Orders" stroke="#60a5fa" strokeWidth={2} fill="url(#ordGrad)" />
          </AreaChart>
        </ResponsiveContainer>
      </motion.div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Top items */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="glass-card p-6">
          <h2 className="font-display font-bold text-white mb-5">Top Selling Items</h2>
          {topItems.length === 0 ? (
            <p className="text-white/30 text-sm text-center py-8">No sales data yet</p>
          ) : (
            <div className="space-y-3">
              {topItems.slice(0, 6).map((item, i) => (
                <div key={item._id} className="flex items-center gap-3">
                  <span className="w-6 h-6 rounded-lg bg-brand-500/20 text-brand-400 text-xs flex items-center justify-center font-bold">{i + 1}</span>
                  <div className="flex-1 min-w-0">
                    <p className="text-white text-sm font-medium truncate">{item.name}</p>
                    <div className="w-full bg-white/5 rounded-full h-1.5 mt-1">
                      <div className="bg-brand-500 h-1.5 rounded-full" style={{ width: `${(item.totalQty / topItems[0].totalQty) * 100}%` }} />
                    </div>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <p className="text-white/80 text-sm font-semibold">{item.totalQty} sold</p>
                    <p className="text-white/30 text-xs">${item.totalRevenue?.toFixed(2)}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </motion.div>

        {/* Status pie + busy hours */}
        <div className="space-y-6">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }} className="glass-card p-6">
            <h2 className="font-display font-bold text-white mb-4">Order Status Mix</h2>
            {statusData.length === 0 ? (
              <p className="text-white/30 text-sm text-center py-4">No data</p>
            ) : (
              <ResponsiveContainer width="100%" height={180}>
                <PieChart>
                  <Pie data={statusData} cx="50%" cy="50%" outerRadius={70} dataKey="value" label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`} labelLine={false} fontSize={10}>
                    {statusData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                  </Pie>
                  <Tooltip formatter={(v) => [v, 'Orders']} contentStyle={{ background: '#1a1a28', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 12 }} />
                </PieChart>
              </ResponsiveContainer>
            )}
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }} className="glass-card p-6">
            <h2 className="font-display font-bold text-white mb-4">Busy Hours</h2>
            <ResponsiveContainer width="100%" height={120}>
              <BarChart data={hourlyData} barSize={8}>
                <XAxis dataKey="hour" tick={{ fill: 'rgba(255,255,255,0.3)', fontSize: 9 }} axisLine={false} tickLine={false} />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="Orders" fill="#f97316" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
