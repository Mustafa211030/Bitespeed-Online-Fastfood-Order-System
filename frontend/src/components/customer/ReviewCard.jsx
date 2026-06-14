import { motion } from 'framer-motion';
import { ThumbsUp, ShieldCheck } from 'lucide-react';
import { StarDisplay } from '../ui/StarRating';
import { timeAgo } from '../../utils/formatters';
import { getInitials } from '../../utils/helpers';

export default function ReviewCard({ review, index = 0 }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
      className="glass-card p-5"
    >
      {/* Header */}
      <div className="flex items-start gap-3 mb-3">
        <div className="w-9 h-9 rounded-full bg-brand-500/20 flex items-center justify-center text-brand-400 font-bold text-sm flex-shrink-0">
          {getInitials(review.user?.name)}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <p className="font-medium text-white text-sm">{review.user?.name}</p>
            {review.isVerifiedPurchase && (
              <span className="flex items-center gap-1 text-xs text-green-400">
                <ShieldCheck size={11} /> Verified
              </span>
            )}
          </div>
          <div className="flex items-center gap-2 mt-0.5">
            <StarDisplay value={review.rating} size={12} />
            <span className="text-white/30 text-xs">{timeAgo(review.createdAt)}</span>
          </div>
        </div>
      </div>

      {/* Content */}
      {review.title && (
        <p className="font-semibold text-white text-sm mb-1">{review.title}</p>
      )}
      <p className="text-white/60 text-sm leading-relaxed">{review.comment}</p>

      {/* Admin reply */}
      {review.adminReply?.text && (
        <div className="mt-4 bg-brand-500/10 border border-brand-500/20 rounded-xl p-3">
          <p className="text-xs text-brand-400 font-semibold mb-1 flex items-center gap-1">
            🍔 BiteSpeed Reply
          </p>
          <p className="text-white/70 text-sm">{review.adminReply.text}</p>
        </div>
      )}

      {/* Footer */}
      <div className="flex items-center gap-4 mt-3 pt-3 border-t border-white/5">
        <button className="flex items-center gap-1.5 text-xs text-white/30 hover:text-white/60 transition-colors">
          <ThumbsUp size={12} />
          Helpful {review.helpful > 0 && `(${review.helpful})`}
        </button>
      </div>
    </motion.div>
  );
}
