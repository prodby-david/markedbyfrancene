import { Check, Copy, Ticket } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Badge } from '../../../components/ui/Badge';
import { PortalButton } from '../../../components/ui/PortalButton';
import { PortalEmptyState } from '../../../components/ui/PortalEmptyState';
import { useCopyToClipboard } from '../../../hooks/useCopyToClipboard';
import { formatManilaDate } from '../../../lib/datetime';
import { formatLoyaltyCouponDiscount } from '../../../lib/loyalty';
import { couponStatusFilterOptions } from '../data/adminNavigation';
import type {
  LoyaltyCouponFilter,
  LoyaltyCouponsTableProps,
  RevokeReasonFormProps,
} from '../types/adminFeature.types';
import { getCouponBadgeVariant } from '../utils/loyalty';
import { AdminFilterPills } from './AdminFilterPills';
import { AdminNotice } from './AdminNotice';
import { ClientMonogram } from './ClientMonogram';

function RevokeReasonForm({
  inputId,
  couponCode,
  value,
  isMutating,
  compact = false,
  onChange,
  onConfirm,
  onCancel,
}: RevokeReasonFormProps) {
  return (
    <div
      className={
        compact
          ? 'inline-flex max-w-xs flex-col items-end gap-2'
          : 'space-y-2 rounded-md bg-blush-100/60 p-3'
      }
    >
      <label
        htmlFor={inputId}
        className={
          compact ? 'sr-only' : 'block text-xs font-medium text-rosewood'
        }
      >
        {compact ? `Revocation reason for ${couponCode}` : 'Revocation reason'}
      </label>
      <input
        id={inputId}
        type="text"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder="Brief reason..."
        className={
          compact
            ? 'h-9 w-full rounded-md border border-border-warm bg-cream px-2.5 text-xs text-espresso focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-rosewood'
            : 'h-10 w-full rounded-md border border-border-warm bg-cream px-3 text-sm text-espresso focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-rosewood'
        }
      />
      <div className="flex items-center gap-1.5">
        <PortalButton
          variant="danger"
          size="sm"
          disabled={isMutating}
          onClick={onConfirm}
        >
          Confirm revoke
        </PortalButton>
        <PortalButton variant="quiet" size="sm" onClick={onCancel}>
          Cancel
        </PortalButton>
      </div>
    </div>
  );
}

export function LoyaltyCouponsTable({
  coupons,
  isMutating,
  onRedeemCoupon,
  onRevokeCoupon,
}: LoyaltyCouponsTableProps) {
  const [statusFilter, setStatusFilter] = useState<LoyaltyCouponFilter>('all');
  const [revokingId, setRevokingId] = useState<string | null>(null);
  const [revokeReason, setRevokeReason] = useState('');
  const [actionError, setActionError] = useState<string | null>(null);
  const { copiedKey, copyValue } = useCopyToClipboard();

  const filteredCoupons = useMemo(() => {
    if (statusFilter === 'all') {
      return coupons;
    }
    return coupons.filter((coupon) => coupon.status === statusFilter);
  }, [coupons, statusFilter]);

  const statusCounts = useMemo(() => {
    const counts = new Map<string, number>();
    counts.set('all', coupons.length);
    for (const coupon of coupons) {
      counts.set(coupon.status, (counts.get(coupon.status) ?? 0) + 1);
    }
    return counts;
  }, [coupons]);

  const cancelRevoke = () => {
    setRevokingId(null);
    setRevokeReason('');
    setActionError(null);
  };

  const handleConfirmRevoke = async (couponId: string) => {
    setActionError(null);
    if (!revokeReason.trim()) {
      setActionError('Enter a brief reason before revoking this coupon.');
      return;
    }
    try {
      await onRevokeCoupon(couponId, revokeReason.trim());
      cancelRevoke();
    } catch {
      return;
    }
  };

  const handleRedeem = async (couponId: string) => {
    try {
      await onRedeemCoupon(couponId, null);
    } catch {
      return;
    }
  };

  return (
    <div>
      {coupons.length > 0 && (
        <div className="border-b border-border-warm/75 bg-cream px-4 py-3 sm:px-5">
          <AdminFilterPills
            ariaLabel="Filter issued coupons by status"
            options={couponStatusFilterOptions}
            activeValue={statusFilter}
            onChange={setStatusFilter}
            getCount={(value) => statusCounts.get(value) ?? 0}
          />
        </div>
      )}

      {actionError && (
        <div className="border-b border-border-warm px-4 py-3 sm:px-5">
          <AdminNotice tone="error" message={actionError} />
        </div>
      )}

      {coupons.length === 0 ? (
        <PortalEmptyState
          compact
          framed={false}
          icon={<Ticket className="h-4 w-4" aria-hidden="true" />}
          title="No discount codes given out yet"
          description="When a client reaches enough finished visits, you can give them a discount code from Client progress."
        />
      ) : filteredCoupons.length === 0 ? (
        <PortalEmptyState
          compact
          framed={false}
          icon={<Ticket className="h-4 w-4" aria-hidden="true" />}
          title="No codes in this filter"
          description="Tap Show all coupons to see every discount code."
          actionLabel="Show all coupons"
          onAction={() => setStatusFilter('all')}
        />
      ) : (
        <>
          <div className="hidden overflow-x-auto lg:block">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-border-warm/75 bg-cream text-xs font-medium text-taupe">
                  <th scope="col" className="whitespace-nowrap py-3 pl-5 pr-4">
                    Coupon code
                  </th>
                  <th scope="col" className="whitespace-nowrap px-4 py-3">
                    Client
                  </th>
                  <th scope="col" className="whitespace-nowrap px-4 py-3">
                    Discount
                  </th>
                  <th scope="col" className="whitespace-nowrap px-4 py-3">
                    Status
                  </th>
                  <th
                    scope="col"
                    className="whitespace-nowrap py-3 pl-4 pr-5 text-right"
                  >
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-warm/70">
                {filteredCoupons.map((coupon) => (
                  <tr
                    key={coupon.id}
                    className="transition-colors hover:bg-sand/25"
                  >
                    <td className="py-3.5 pl-5 pr-4 align-middle">
                      <button
                        type="button"
                        onClick={() => {
                          void copyValue(coupon.code, coupon.code);
                        }}
                        className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold text-espresso transition-colors hover:text-rosewood focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rosewood tabular-nums cursor-pointer"
                      >
                        <span>{coupon.code}</span>
                        {copiedKey === coupon.code ? (
                          <Check
                            className="h-3.5 w-3.5 text-rosewood"
                            aria-hidden="true"
                          />
                        ) : (
                          <Copy
                            className="h-3.5 w-3.5 text-taupe"
                            aria-hidden="true"
                          />
                        )}
                      </button>
                      <p className="mt-1 text-xs text-taupe tabular-nums">
                        Expires {formatManilaDate(coupon.expires_at)}
                      </p>
                    </td>
                    <td className="px-4 py-3.5 align-middle">
                      <div className="flex items-center gap-2.5">
                        <ClientMonogram name={coupon.client_name} size="sm" />
                        <div className="min-w-0">
                          <p className="font-medium text-espresso">
                            {coupon.client_name}
                          </p>
                          <p className="text-xs text-taupe tabular-nums">
                            Visit {coupon.milestone_number} reward
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3.5 align-middle font-semibold text-espresso tabular-nums">
                      {formatLoyaltyCouponDiscount(coupon)}
                    </td>
                    <td className="px-4 py-3.5 align-middle">
                      <Badge variant={getCouponBadgeVariant(coupon.status)}>
                        {coupon.status.charAt(0).toUpperCase() +
                          coupon.status.slice(1)}
                      </Badge>
                      {coupon.redeemed_booking_reference && (
                        <p className="mt-1 text-xs text-taupe tabular-nums">
                          Used on {coupon.redeemed_booking_reference}
                        </p>
                      )}
                      {coupon.revoked_reason && (
                        <p className="mt-1 text-xs text-rosewood">
                          {coupon.revoked_reason}
                        </p>
                      )}
                    </td>
                    <td className="py-3.5 pl-4 pr-5 text-right align-middle">
                      {coupon.status === 'active' ? (
                        revokingId === coupon.id ? (
                          <RevokeReasonForm
                            inputId={`revoke-reason-${coupon.id}`}
                            couponCode={coupon.code}
                            value={revokeReason}
                            isMutating={isMutating}
                            compact
                            onChange={setRevokeReason}
                            onConfirm={() => {
                              void handleConfirmRevoke(coupon.id);
                            }}
                            onCancel={cancelRevoke}
                          />
                        ) : (
                          <div className="inline-flex items-center gap-2">
                            <PortalButton
                              variant="secondary"
                              size="sm"
                              disabled={isMutating}
                              onClick={() => {
                                void handleRedeem(coupon.id);
                              }}
                            >
                              Mark redeemed
                            </PortalButton>
                            <PortalButton
                              variant="quiet"
                              size="sm"
                              disabled={isMutating}
                              onClick={() => {
                                setRevokingId(coupon.id);
                                setRevokeReason('');
                                setActionError(null);
                              }}
                              className="text-rosewood hover:bg-blush-100"
                            >
                              Revoke
                            </PortalButton>
                          </div>
                        )
                      ) : (
                        <span className="text-xs text-taupe">Archived</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <ul className="divide-y divide-border-warm lg:hidden">
            {filteredCoupons.map((coupon) => (
              <li key={coupon.id} className="space-y-3 px-4 py-4">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="flex min-w-0 items-center gap-2.5">
                    <ClientMonogram name={coupon.client_name} size="sm" />
                    <div className="min-w-0">
                      <p className="font-mono text-sm font-semibold text-espresso tabular-nums">
                        {coupon.code}
                      </p>
                      <p className="text-sm text-espresso">
                        {coupon.client_name}
                      </p>
                      <p className="text-xs text-taupe tabular-nums">
                        Visit {coupon.milestone_number} reward, expires{' '}
                        {formatManilaDate(coupon.expires_at)}
                      </p>
                    </div>
                  </div>
                  <Badge variant={getCouponBadgeVariant(coupon.status)}>
                    {coupon.status.charAt(0).toUpperCase() +
                      coupon.status.slice(1)}
                  </Badge>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-sm font-semibold text-espresso tabular-nums">
                    {formatLoyaltyCouponDiscount(coupon)}
                  </span>

                  {coupon.status === 'active' && (
                    <div className="flex flex-wrap items-center gap-2">
                      <PortalButton
                        variant="secondary"
                        size="sm"
                        onClick={() => {
                          void copyValue(coupon.code, coupon.code);
                        }}
                      >
                        {copiedKey === coupon.code ? 'Copied' : 'Copy'}
                      </PortalButton>
                      <PortalButton
                        variant="secondary"
                        size="sm"
                        disabled={isMutating}
                        onClick={() => {
                          void handleRedeem(coupon.id);
                        }}
                      >
                        Mark redeemed
                      </PortalButton>
                      <PortalButton
                        variant="danger"
                        size="sm"
                        disabled={isMutating}
                        onClick={() => {
                          setRevokingId(
                            revokingId === coupon.id ? null : coupon.id,
                          );
                          setRevokeReason('');
                        }}
                      >
                        Revoke
                      </PortalButton>
                    </div>
                  )}
                </div>

                {revokingId === coupon.id && (
                  <RevokeReasonForm
                    inputId={`mobile-revoke-${coupon.id}`}
                    couponCode={coupon.code}
                    value={revokeReason}
                    isMutating={isMutating}
                    onChange={setRevokeReason}
                    onConfirm={() => {
                      void handleConfirmRevoke(coupon.id);
                    }}
                    onCancel={cancelRevoke}
                  />
                )}
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}
