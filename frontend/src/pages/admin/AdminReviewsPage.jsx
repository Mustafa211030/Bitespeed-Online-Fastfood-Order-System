import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Star, Eye, EyeOff, MessageSquare, X, Send, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { apiSlice } from '../../store/slices/apiSlice';

const reviewAdminApi = apiSlice.injectEndpoints({
  endpoints: (b) => ({
    getAdminReviews: b.query({ query: (p) => ({ url: '/admin/reviews', params: p }), providesTags: ['Review'] }),
    replyToReview: b.mutation({ query: ({ id, text }) => ({ url: `/admin/reviews/${id}/reply`, method: 'PATCH', body: { text } }), invalidatesTags: ['Review'] }),
    toggleReviewVisibility: b.mutation({ query: (id) => ({ url: `/admin/reviews/${id}/visibility`, method: 'PATCH' }), invalidatesTags: ['Review'] }),
  }),
  overrideExisting: false,
});

function StarRating({ value }) {
  return (
    <div className="flex gap-0.5">
      {[1, 2, 3, 4, 5].map(n => (
        <Star key={n} size={13} className={n <= value ? 'text-yellow-400 fill-yellow-400' : 'text-white/20'} />
      ))}
    </div>
  );
}

export default function AdminReviewsPage() {
  const [page, setPage] = useState(1);
  const [replyModal, setReplyModal] = useState(null); // review object
  const [replyText, setReplyText] = useState('');

  const { data, isLoading } = reviewAdminApi.useGetAdminReviewsQuery({ page, limit: 15 });
  const [replyToReview, { isLoading: replying }] = reviewAdminApi.useReplyToReviewMutation();
  const [toggleVisibility] = reviewAdminApi.useToggleReviewVisibilityMutation();

  const reviews = data?.data?.reviews || [];
  const total = data?.data?.total || 0;

  const openReply = (review) => { setReplyModal(review); setReplyText(review.adminReply?.text || ''); };

  const handleReply = async () => {
    if (!replyText.trim()) return;
    try {
      await replyToReview({ id: replyModal._id, text: replyText }).unwrap();
      toast.success('Reply posted');
      setReplyModal(null);
    } catch (err) { toast.error(err?.data?.message || 'Failed'); }
  };

  const handleToggle = async (id) => {
    try {
      await toggleVisibility(id).unwrap();
      toast.success('Visibility updated');
    } catch (err) { toast.error(err?.data?.message || 'Failed'); }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-black text-white flex items-center gap-2">
          <Star size={24} className="text-brand-400" /> Reviews
        </h1>
        <p className="text-white/40 text-sm">{total} total reviews</p>
      </div>

      {isLoading ? (
        <div className="space-y-3">{[...Array(5)].map((_, i) => <div key={i} className="skeleton h-24 rounded-2xl" />)}</div>
      ) : reviews.length === 0 ? (
        <div className="glass-card p-12 text-center text-white/30">
          <Star size={48} strokeWidth={1} className="mx-auto mb-3" />
          <p>No reviews yet</p>
        </div>
      ) : (
        <div className="space-y-3">
          {reviews.map((review, i) => (
            <motion.div key={review._id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}
              className={`glass-card p-5 ${!review.isVisible ? 'opacity-50' : ''}`}>
              <div className="flex items-start justify-between gap-4 flex-wrap">
                {/* Left */}
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-3 mb-2">
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 rounded-full bg-brand-500/20 flex items-center justify-center text-brand-400 text-xs font-bold">
                        {review.user?.name?.[0]?.toUpperCase()}
                      </div>
                      <span className="text-white font-medium text-sm">{review.user?.name}</span>
                    </div>
                    <StarRating value={review.rating} />
                    {review.isVerifiedPurchase && <span className="badge badge-green">Verified</span>}
                    {!review.isVisible && <span className="badge bg-gray-500/20 text-gray-400 border-gray-500/30">Hidden</span>}
                  </div>

                  {review.title && <p className="font-semibold text-white text-sm mb-1">{review.title}</p>}
                  <p className="text-white/60 text-sm leading-relaxed">{review.comment}</p>

                  {review.menuItem && (
                    <p className="text-xs text-white/30 mt-2">📦 {review.menuItem?.name}</p>
                  )}
                  <p className="text-xs text-white/20 mt-1">{new Date(review.createdAt).toLocaleDateString()}</p>

                  {/* Existing admin reply */}
                  {review.adminReply?.text && (
                    <div className="mt-3 bg-brand-500/10 border border-brand-500/20 rounded-xl p-3">
                      <p className="text-xs text-brand-400 font-semibold mb-1">BiteSpeed Reply:</p>
                      <p className="text-white/70 text-sm">{review.adminReply.text}</p>
                    </div>
                  )}
                </div>

                {/* Actions */}
                <div className="flex flex-col gap-2 flex-shrink-0">
                  <button onClick={() => openReply(review)} className="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg border border-blue-500/30 text-blue-400 hover:bg-blue-500/10 transition-colors">
                    <MessageSquare size={12} /> {review.adminReply?.text ? 'Edit Reply' : 'Reply'}
                  </button>
                  <button onClick={() => handleToggle(review._id)} className="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg border border-white/10 text-white/50 hover:bg-white/5 transition-colors">
                    {review.isVisible ? <><EyeOff size={12} /> Hide</> : <><Eye size={12} /> Show</>}
                  </button>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* Pagination */}
      {total > 15 && (
        <div className="flex justify-center gap-2">
          <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1} className="btn-ghost text-sm disabled:opacity-30">← Prev</button>
          <span className="text-white/40 text-sm self-center">Page {page}</span>
          <button onClick={() => setPage(p => p + 1)} disabled={reviews.length < 15} className="btn-ghost text-sm disabled:opacity-30">Next →</button>
        </div>
      )}

      {/* Reply Modal */}
      <AnimatePresence>
        {replyModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setReplyModal(null)} />
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }}
              className="relative w-full max-w-md glass-card p-6">
              <div className="flex justify-between items-center mb-4">
                <h3 className="font-display font-bold text-white">Reply to Review</h3>
                <button onClick={() => setReplyModal(null)} className="btn-ghost p-1.5"><X size={16} /></button>
              </div>

              <div className="glass-card p-3 mb-4">
                <div className="flex items-center gap-2 mb-1">
                  <StarRating value={replyModal.rating} />
                  <span className="text-white/50 text-xs">by {replyModal.user?.name}</span>
                </div>
                <p className="text-white/60 text-sm">{replyModal.comment}</p>
              </div>

              <textarea
                value={replyText}
                onChange={e => setReplyText(e.target.value)}
                placeholder="Write your reply…"
                rows={4}
                className="input-glass resize-none mb-4"
              />
              <div className="flex gap-3">
                <button onClick={handleReply} disabled={replying || !replyText.trim()} className="btn-brand flex-1 flex items-center justify-center gap-2">
                  {replying ? <Loader2 size={15} className="animate-spin" /> : <Send size={15} />}
                  {replying ? 'Posting…' : 'Post Reply'}
                </button>
                <button onClick={() => setReplyModal(null)} className="btn-ghost px-5">Cancel</button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
