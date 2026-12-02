import { Award } from 'lucide-react';
import { motion } from 'motion/react';
import { useMemo, useState } from 'react';
import { PortalEmptyState } from '../../../components/ui/PortalEmptyState';
import { PortalPageHeader } from '../../../components/ui/PortalPageHeader';
import { Skeleton } from '../../../components/ui/Skeleton';
import { cn } from '../../../lib/cn';
import { adminTabPillTransition } from '../utils/adminMotion';
import { AdminStatStrip } from '../components/AdminStatStrip';
import { LoyaltyClientList } from '../components/LoyaltyClientList';
import { LoyaltyCouponsTable } from '../components/LoyaltyCouponsTable';
import { LoyaltyPolicyForm } from '../components/LoyaltyPolicyForm';
import {
  useAdminLoyaltyMutations,
  useAdminLoyaltyQuery,
} from '../hooks/useAdminLoyalty';
import type { LoyaltyTabView } from '../types/adminFeature.types';
import { getUnclaimedRewardsCount } from '../utils/loyalty';

export function AdminLoyaltyPage() {
  const { data, isLoading, isError, refetch } = useAdminLoyaltyQuery();
  const mutations = useAdminLoyaltyMutations();
  const [activeTab, setActiveTab] = useState<LoyaltyTabView>('clients');

  const stats = useMemo(() => {
    if (!data) {
      return {
        qualifiedClients: 0,
        unclaimedRewards: 0,
        activeCoupons: 0,
        redeemedCoupons: 0,
      };
    }
    const threshold = Math.max(1, data.policy.required_completed_bookings);
    return {
      qualifiedClients: data.clients.filter(
        (client) => client.completed_bookings_count >= threshold,
      ).length,
      unclaimedRewards: getUnclaimedRewardsCount(data),
      activeCoupons: data.coupons.filter((c) => c.status === 'active').length,
      redeemedCoupons: data.coupons.filter((c) => c.status === 'redeemed')
        .length,
    };
  }, [data]);

  const policyKey = data ? JSON.stringify(data.policy) : 'loading';

  return (
    <div className="space-y-7">
      <PortalPageHeader
        title="Loyalty"
        description="Thank returning clients with automatic discount codes after repeat visits."
      />

      {isError ? (
        <PortalEmptyState
          icon={<Award className="h-4 w-4" aria-hidden="true" />}
          title="Can't load loyalty rewards right now"
          description="Check your internet connection and tap Try again."
          actionLabel="Try again"
          onAction={() => {
            void refetch();
          }}
        />
      ) : isLoading || data === undefined ? (
        <div className="space-y-7">
          <div className="overflow-hidden rounded-lg border border-border-warm/85 bg-cream">
            <div className="grid grid-cols-2 lg:grid-cols-4">
              {Array.from({ length: 4 }, (_, index) => (
                <div
                  key={index}
                  className="space-y-2.5 border-b border-r border-border-warm/75 px-5 py-4 last:border-r-0 lg:border-b-0"
                >
                  <Skeleton className="h-3.5 w-24" />
                  <Skeleton className="h-7 w-16" />
                  <Skeleton className="h-3 w-28" />
                </div>
              ))}
            </div>
          </div>
          <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
            <Skeleton className="h-80 w-full rounded-lg xl:col-span-8" />
            <Skeleton className="h-80 w-full rounded-lg xl:col-span-4" />
          </div>
        </div>
      ) : data === null ? (
        <PortalEmptyState
          icon={<Award className="h-4 w-4" aria-hidden="true" />}
          title="Repeat-client rewards aren't set up yet"
          description="Once your loyalty program is turned on, returning clients will automatically earn discount codes after every 5 finished appointments, and you can track them right here."
          actionLabel="View bookings"
          actionTo="/admin/bookings"
        />
      ) : (
        <>
          <AdminStatStrip
            ariaLabel="Loyalty summary figures"
            items={[
              {
                label: `Clients at ${data.policy.required_completed_bookings}+ visits`,
                value: stats.qualifiedClients,
                hint: 'Milestone qualifiers',
              },
              {
                label: 'Rewards ready',
                value: stats.unclaimedRewards,
                hint: 'Awaiting coupon issuance',
                accent: stats.unclaimedRewards > 0,
              },
              {
                label: 'Active coupons',
                value: stats.activeCoupons,
                hint: 'Ready for client checkout',
              },
              {
                label: 'Redeemed total',
                value: stats.redeemedCoupons,
                hint: 'Applied repeat-client perks',
              },
            ]}
          />

          <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-12">
            <section
              aria-label="Client milestones and coupon ledger"
              className="min-w-0 overflow-hidden rounded-lg border border-border-warm/85 bg-cream xl:col-span-8"
            >
              <div
                role="tablist"
                aria-label="Loyalty ledger view"
                className="flex gap-1.5 overflow-x-auto border-b border-border-warm/75 bg-cream px-4 py-2.5 sm:px-5"
              >
                {(
                  [
                    {
                      id: 'clients',
                      label: 'Client progress',
                      count: data.clients.length,
                    },
                    {
                      id: 'coupons',
                      label: 'Issued coupons',
                      count: data.coupons.length,
                    },
                  ] as const
                ).map((tab) => {
                  const active = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setActiveTab(tab.id)}
                      className={cn(
                        'relative inline-flex min-h-9 shrink-0 items-center gap-2 whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-medium transition-colors active:translate-y-px focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rosewood cursor-pointer',
                        active
                          ? 'text-espresso'
                          : 'text-taupe hover:bg-sand/35 hover:text-espresso',
                      )}
                    >
                      {active && (
                        <motion.span
                          layoutId="admin-loyalty-tab"
                          transition={adminTabPillTransition}
                          aria-hidden="true"
                          className="absolute inset-0 rounded-md border border-border-warm/85 bg-sand/60"
                        />
                      )}
                      <span className="relative z-10">{tab.label}</span>
                      <span
                        className={cn(
                          'relative z-10 rounded-full px-1.5 py-0.5 text-xs leading-none tabular-nums',
                          active
                            ? 'bg-cream text-espresso'
                            : 'bg-sand/60 text-taupe',
                        )}
                      >
                        {tab.count}
                      </span>
                    </button>
                  );
                })}
              </div>

              {activeTab === 'clients' ? (
                <LoyaltyClientList
                  clients={data.clients}
                  policy={data.policy}
                  isMutating={mutations.isMutating}
                  onIssueCoupon={async (payload) => {
                    await mutations.issueCouponMutation.mutateAsync(payload);
                  }}
                />
              ) : (
                <LoyaltyCouponsTable
                  coupons={data.coupons}
                  isMutating={mutations.isMutating}
                  onRedeemCoupon={async (couponId, bookingReference) => {
                    await mutations.redeemCouponMutation.mutateAsync({
                      couponId,
                      bookingReference,
                    });
                  }}
                  onRevokeCoupon={async (couponId, reason) => {
                    await mutations.revokeCouponMutation.mutateAsync({
                      couponId,
                      reason,
                    });
                  }}
                />
              )}
            </section>

            <div className="min-w-0 xl:sticky xl:top-20 xl:col-span-4">
              <LoyaltyPolicyForm
                key={policyKey}
                policy={data.policy}
                isSaving={mutations.isMutating}
                onSavePolicy={async (payload) => {
                  await mutations.updatePolicyMutation.mutateAsync(payload);
                }}
              />
            </div>
          </div>
        </>
      )}
    </div>
  );
}
