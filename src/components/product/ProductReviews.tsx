import React, { useState } from 'react';
import { CheckCircle2, Trash2 } from 'lucide-react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { reviewService } from '../../services';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { getErrorMessage } from '../../lib/api';
import { formatDate } from '../../lib/format';
import { RatingStars } from '../ui/RatingStars';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';

interface ProductReviewsProps {
  productId: string;
}

export const ProductReviews: React.FC<ProductReviewsProps> = ({ productId }) => {
  const { user, isAuthenticated, isAdmin } = useAuth();
  const { showToast } = useToast();
  const queryClient = useQueryClient();

  const [rating, setRating] = useState(5);
  const [title, setTitle] = useState('');
  const [comment, setComment] = useState('');

  const reviewsQuery = useQuery({
    queryKey: ['reviews', productId],
    queryFn: () => reviewService.getByProduct(productId),
  });

  const submitMutation = useMutation({
    mutationFn: () => reviewService.submit(productId, { rating, title, comment }),
    onSuccess: () => {
      setTitle('');
      setComment('');
      queryClient.invalidateQueries({ queryKey: ['reviews', productId] });
      queryClient.invalidateQueries({ queryKey: ['product'] });
      showToast('Review submitted!', 'success');
    },
    onError: (err) => showToast(getErrorMessage(err), 'error'),
  });

  const deleteMutation = useMutation({
    mutationFn: reviewService.remove,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reviews', productId] });
      showToast('Review deleted', 'info');
    },
    onError: (err) => showToast(getErrorMessage(err), 'error'),
  });

  const reviews = reviewsQuery.data || [];

  return (
    <section className="mt-12 rounded-3xl border border-[#EAEAEA] bg-white p-5 sm:p-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-6">
        <h2 className="text-lg sm:text-xl font-extrabold text-[#171717]">
          Customer Reviews ({reviews.length})
        </h2>
      </div>

      {/* Write a review */}
      {isAuthenticated ? (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (comment.trim().length < 3) {
              showToast('Please write a short review comment.', 'error');
              return;
            }
            submitMutation.mutate();
          }}
          className="mb-8 rounded-2xl bg-[#F7F7F7] p-4 sm:p-5 space-y-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-sm font-bold text-[#171717]">Share your experience</p>
            <RatingStars rating={rating} size="md" interactive onChange={setRating} />
          </div>
          <Input
            placeholder="Headline (optional)"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
          <textarea
            rows={3}
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="What did you like or dislike about this device?"
            className="w-full rounded-xl border border-[#EAEAEA] bg-white p-3.5 text-sm text-[#171717] placeholder:text-[#858585] focus:border-[#FF5A1F] focus:outline-none focus:ring-2 focus:ring-[#FF5A1F]/15"
            required
          />
          <Button type="submit" isLoading={submitMutation.isPending}>
            Submit Review
          </Button>
        </form>
      ) : (
        <div className="mb-8 rounded-2xl bg-[#F7F7F7] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <p className="text-sm text-[#858585]">Sign in to rate and review this product.</p>
          <Link to="/login">
            <Button variant="dark" size="sm">Login to Review</Button>
          </Link>
        </div>
      )}

      {/* List */}
      {reviews.length === 0 ? (
        <p className="text-sm text-[#858585] py-6 text-center">
          No reviews yet. Be the first to review this product!
        </p>
      ) : (
        <div className="divide-y divide-[#EAEAEA]">
          {reviews.map((review) => {
            const canDelete = isAdmin || review.userId?._id === user?._id;
            return (
              <div key={review._id} className="py-5 first:pt-0 last:pb-0">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-bold text-[#171717]">
                        {review.userId?.name || 'Customer'}
                      </span>
                      {review.isVerifiedPurchase && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#16A34A]/10 px-2 py-0.5 text-[10px] font-bold text-[#16A34A]">
                          <CheckCircle2 className="h-3 w-3" /> Verified Purchase
                        </span>
                      )}
                    </div>
                    <div className="mt-1 flex items-center gap-2">
                      <RatingStars rating={review.rating} />
                      <span className="text-[11px] text-[#858585]">{formatDate(review.createdAt)}</span>
                    </div>
                  </div>
                  {canDelete && (
                    <button
                      onClick={() => deleteMutation.mutate(review._id)}
                      className="text-[#858585] hover:text-red-500 transition-colors p-1"
                      aria-label="Delete review"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>
                {review.title && (
                  <p className="mt-2 text-sm font-bold text-[#171717]">{review.title}</p>
                )}
                <p className="mt-1 text-sm text-[#858585] leading-relaxed">{review.comment}</p>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
};
