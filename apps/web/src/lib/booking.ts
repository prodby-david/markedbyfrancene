import type { BookingDepositProof } from '../types/booking.types';

function parseProofTimestamp(value: string): number {
  const ms = Date.parse(value);
  return Number.isNaN(ms) ? Number.NEGATIVE_INFINITY : ms;
}

export function getLatestDepositProof(
  proofs: readonly BookingDepositProof[] | null | undefined,
): BookingDepositProof | null {
  if (!proofs || proofs.length === 0) {
    return null;
  }

  let latest = proofs[0];
  let latestMs = parseProofTimestamp(latest.created_at);

  for (let index = 1; index < proofs.length; index += 1) {
    const candidate = proofs[index];
    const candidateMs = parseProofTimestamp(candidate.created_at);
    if (
      candidateMs > latestMs ||
      (candidateMs === latestMs && candidate.id > latest.id)
    ) {
      latest = candidate;
      latestMs = candidateMs;
    }
  }

  return latest;
}
