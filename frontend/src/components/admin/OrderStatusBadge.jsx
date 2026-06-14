import { STATUS_LABELS, STATUS_COLORS } from '../../utils/formatters';

export default function OrderStatusBadge({ status }) {
  const c = STATUS_COLORS[status] || { bg: 'bg-white/10', text: 'text-white/50', border: 'border-white/10' };
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${c.bg} ${c.text} ${c.border}`}>
      {STATUS_LABELS[status] || status}
    </span>
  );
}
