import { useState } from 'react';
import { motion } from 'framer-motion';
import { Send, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { StarInput } from '../ui/StarRating';
import { apiSlice } from '../../store/slices/apiSlice';

const reviewApi = apiSlice.injectEndpoints({
  endpoints: (b) => ({
    submitReview: b.mutation({
      query: (data) => ({ url: '/reviews', method: 'POST', body: data }),
      invalidatesTags: ['Review'],
    }),
  }),
  overrideExisting: false,
});

export default function ReviewForm({ menuItemId, orderId, onSuccess }) {
  const [rating, setRating] = useState(0);
  const [title, setTitle] = useState('');
  const [comment, setComment] = useState('');
  const [submitReview, { isLoading }] = reviewApi.useSubmitReviewMutation();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!rating) { toast.error('Please select a star rating'); return; }
    try {
      await submitReview({
        ...(menuItemId && { menuItem: menuItemId }),
        ...(orderId    && { order: orderId }),
        rating,
        title: title.trim() || undefined,
        comment: comment.trim() || undefined,
      }).unwrap();
      toast.success('Review submitted! Thank you 🙏');
      setRating(0); setTitle(''); setComment('');
      onSuccess?.();
    } catch (err) {
      toast.error(err?.data?.message || 'Failed to submit review');
    }
  };

  return (
    <motion.form
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      onSubmit={handleSubmit}
      className="glass-card p-5 space-y-4"
    >
      <h3 className="font-display font-semibold text-white">Leave a Review</h3>

      <div>
        <p className="text-xs text-white/40 mb-2">Your rating *</p>
        <StarInput value={rating} onChange={setRating} size={28} />
      </div>

      <input
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="Review title (optional)"
        maxLength={100}
        className="input-glass text-sm"
      />

      <textarea
        value={comment}
        onChange={(e) => setComment(e.target.value)}
        placeholder="Share your experience…"
        rows={3}
        maxLength={1000}
        className="input-glass text-sm resize-none"
      />
      <p className="text-xs text-white/20 text-right">{comment.length}/1000</p>

      <button
        type="submit"
        disabled={isLoading || !rating}
        className="btn-brand flex items-center gap-2 text-sm"
      >
        {isLoading ? <Loader2 size={14} className="animate-spin" /> : <Send size={14} />}
        {isLoading ? 'Submitting…' : 'Submit Review'}
      </button>
    </motion.form>
  );
}
