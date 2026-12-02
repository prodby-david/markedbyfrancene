import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  fetchAdminLoyalty,
  issueAdminLoyaltyCoupon,
  redeemAdminLoyaltyCoupon,
  revokeAdminLoyaltyCoupon,
  updateAdminLoyaltyPolicy,
} from '../../../api/admin.api';
import { adminQueryKeys } from '../../../api/queryKeys';
import { useAuthUser } from '../../../hooks/useAuthUser';
import { notifyApiError, notifyInfo, notifySuccess } from '../../../lib/toast';

export function useAdminLoyaltyQuery() {
  const { data: user } = useAuthUser();

  return useQuery({
    queryKey: adminQueryKeys.loyalty,
    queryFn: ({ signal }) => fetchAdminLoyalty(signal),
    enabled: user?.role === 'admin',
    staleTime: 15_000,
  });
}

export function useAdminLoyaltyMutations() {
  const queryClient = useQueryClient();

  const invalidateLoyalty = async () => {
    await queryClient.invalidateQueries({ queryKey: adminQueryKeys.loyalty });
  };

  const updatePolicyMutation = useMutation({
    mutationFn: updateAdminLoyaltyPolicy,
    onSuccess: async () => {
      notifySuccess(
        'Loyalty rule saved',
        'Future repeat-client rewards will follow this policy.',
      );
      await invalidateLoyalty();
    },
    onError: (error) => notifyApiError('Unable to save loyalty rule', error),
  });

  const issueCouponMutation = useMutation({
    mutationFn: issueAdminLoyaltyCoupon,
    onSuccess: async (coupon) => {
      notifySuccess(
        'Discount coupon issued',
        `Code ${coupon.code} issued for ${coupon.client_name}.`,
      );
      await invalidateLoyalty();
    },
    onError: (error) => notifyApiError('Unable to issue coupon', error),
  });

  const redeemCouponMutation = useMutation({
    mutationFn: ({
      couponId,
      bookingReference,
    }: {
      couponId: string;
      bookingReference?: string | null;
    }) => redeemAdminLoyaltyCoupon(couponId, bookingReference),
    onSuccess: async (coupon) => {
      notifySuccess('Coupon marked redeemed', coupon.code);
      await invalidateLoyalty();
    },
    onError: (error) => notifyApiError('Unable to redeem coupon', error),
  });

  const revokeCouponMutation = useMutation({
    mutationFn: ({ couponId, reason }: { couponId: string; reason: string }) =>
      revokeAdminLoyaltyCoupon(couponId, reason),
    onSuccess: async (coupon) => {
      notifyInfo('Coupon revoked', coupon.code);
      await invalidateLoyalty();
    },
    onError: (error) => notifyApiError('Unable to revoke coupon', error),
  });

  const isMutating =
    updatePolicyMutation.isPending ||
    issueCouponMutation.isPending ||
    redeemCouponMutation.isPending ||
    revokeCouponMutation.isPending;

  return {
    updatePolicyMutation,
    issueCouponMutation,
    redeemCouponMutation,
    revokeCouponMutation,
    isMutating,
  };
}
