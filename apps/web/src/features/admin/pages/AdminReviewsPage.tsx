import { MessageSquareQuote } from 'lucide-react';
import { PortalEmptyState } from '../../../components/ui/PortalEmptyState';
import { PortalPageHeader } from '../../../components/ui/PortalPageHeader';
import { Skeleton } from '../../../components/ui/Skeleton';
import { AdminFilterPills } from '../components/AdminFilterPills';
import { AdminStatStrip } from '../components/AdminStatStrip';
import { ReviewModerationCard } from '../components/ReviewModerationCard';
import { reviewFilterOptions } from '../data/adminNavigation';
import { useAdminReviews } from '../hooks/useAdminReviews';

export function AdminReviewsPage() {
  const {
    isLoading,
    isError,
    refetch,
    filter,
    setFilter,
    stats,
    filteredReviews,
    moderateMutation,
  } = useAdminReviews();

  return (
    <div className="space-y-7">
      <PortalPageHeader
        title="Reviews"
        description="Read feedback from finished appointments and choose which reviews appear on your website."
      />

      {isError ? (
        <PortalEmptyState
          icon={<MessageSquareQuote className="h-4 w-4" aria-hidden="true" />}
          title="Can't load client reviews right now"
          description="Check your internet connection and tap Try again."
          actionLabel="Try again"
          onAction={() => {
            void refetch();
          }}
        />
      ) : isLoading ? (
        <div className="space-y-7">
          <div className="overflow-hidden rounded-lg border border-border-warm/85 bg-cream">
            <div className="grid grid-cols-2 lg:grid-cols-4">
              {Array.from({ length: 4 }, (_, index) => (
                <div
                  key={index}
                  className="space-y-2.5 border-b border-r border-border-warm/75 px-5 py-4 last:border-r-0 lg:border-b-0"
                >
                  <Skeleton className="h-3.5 w-24" />
                  <Skeleton className="h-7 w-14" />
                </div>
              ))}
            </div>
          </div>
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            {Array.from({ length: 4 }, (_, index) => (
              <Skeleton key={index} className="h-44 w-full rounded-lg" />
            ))}
          </div>
        </div>
      ) : stats.total === 0 ? (
        <PortalEmptyState
          icon={<MessageSquareQuote className="h-4 w-4" aria-hidden="true" />}
          title="No client reviews yet"
          description="After you finish an appointment, your client can leave a review. Every review arrives here first so you can decide whether to show it on your website."
        />
      ) : (
        <>
          <AdminStatStrip
            ariaLabel="Client review summary"
            items={[
              { label: 'All reviews', value: stats.total },
              {
                label: 'Waiting for approval',
                value: stats.pendingCount,
                accent: stats.pendingCount > 0,
              },
              { label: 'Shown on website', value: stats.publishedCount },
              {
                label: 'Average rating',
                value:
                  stats.publishedCount > 0
                    ? `${stats.averagePublicRating.toFixed(1)} / 5.0`
                    : '—',
              },
            ]}
          />

          <div className="flex flex-wrap items-center justify-between gap-3">
            <AdminFilterPills
              ariaLabel="Filter reviews by visibility"
              options={reviewFilterOptions}
              activeValue={filter}
              onChange={setFilter}
              getCount={(value) =>
                value === 'all'
                  ? stats.total
                  : value === 'pending'
                    ? stats.pendingCount
                    : stats.publishedCount
              }
            />
            <p className="text-xs font-medium text-taupe tabular-nums">
              Showing {filteredReviews.length} of {stats.total} reviews
            </p>
          </div>

          {filteredReviews.length === 0 ? (
            <PortalEmptyState
              icon={
                <MessageSquareQuote className="h-4 w-4" aria-hidden="true" />
              }
              title="No reviews match this filter"
              description="Switch back to All verified to see every client review."
              actionLabel="Show all reviews"
              onAction={() => setFilter('all')}
            />
          ) : (
            <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
              {filteredReviews.map((review) => (
                <ReviewModerationCard
                  key={review.id}
                  review={review}
                  isUpdating={moderateMutation.isPending}
                  onTogglePublish={(reviewId, nextPublished) => {
                    moderateMutation.mutate({
                      reviewId,
                      isPublished: nextPublished,
                    });
                  }}
                />
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
