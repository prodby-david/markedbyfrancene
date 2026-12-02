import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useMemo, useState } from 'react';
import { fetchAdminReviews, moderateAdminReview } from '../../../api/admin.api';
import { adminQueryKeys, catalogQueryKeys } from '../../../api/queryKeys';
import { useAuthUser } from '../../../hooks/useAuthUser';
import { notifyApiError, notifyInfo, notifySuccess } from '../../../lib/toast';
import type { ReviewModerationFilter } from '../types/adminFeature.types';

export function useAdminReviews() {
  const queryClient = useQueryClient();
  const { data: user } = useAuthUser();
  const [filter, setFilter] = useState<ReviewModerationFilter>('all');

  const query = useQuery({
    queryKey: adminQueryKeys.reviews,
    queryFn: ({ signal }) => fetchAdminReviews(signal),
    enabled: user?.role === 'admin',
    staleTime: 30_000,
  });

  const moderateMutation = useMutation({
    mutationFn: ({
      reviewId,
      isPublished,
    }: {
      reviewId: string;
      isPublished: boolean;
    }) => moderateAdminReview(reviewId, isPublished),
    onSuccess: async (_data, variables) => {
      if (variables.isPublished) {
        notifySuccess(
          'Review published',
          'This verified review is now visible on the public site.',
        );
      } else {
        notifyInfo(
          'Review hidden',
          'Removed from public display while keeping the audit record.',
        );
      }
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: adminQueryKeys.reviews }),
        queryClient.invalidateQueries({
          queryKey: catalogQueryKeys.reviewsPrefix,
        }),
      ]);
    },
    onError: (error) => notifyApiError('Unable to update review', error),
  });

  const stats = useMemo(() => {
    const reviews = query.data ?? [];
    const published = reviews.filter((r) => r.is_published);
    const pending = reviews.filter((r) => !r.is_published);
    const avgPublic =
      published.length === 0
        ? 0
        : Number(
            (
              published.reduce((sum, r) => sum + r.rating, 0) / published.length
            ).toFixed(1),
          );
    return {
      total: reviews.length,
      pendingCount: pending.length,
      publishedCount: published.length,
      averagePublicRating: avgPublic,
    };
  }, [query.data]);

  const filteredReviews = useMemo(() => {
    const reviews = query.data ?? [];
    if (filter === 'pending') {
      return reviews.filter((r) => !r.is_published);
    }
    if (filter === 'published') {
      return reviews.filter((r) => r.is_published);
    }
    return reviews;
  }, [query.data, filter]);

  return {
    ...query,
    filter,
    setFilter,
    stats,
    filteredReviews,
    moderateMutation,
  };
}
