import { getApiResource } from './client';

export function fetchDepositProofViewUrl(
  bookingId: string,
  proofId?: string,
): Promise<{ url: string }> {
  return getApiResource<{ url: string }>(
    `/api/bookings/${bookingId}/deposit-proof/url`,
    proofId ? { params: { proof_id: proofId } } : undefined,
  );
}
