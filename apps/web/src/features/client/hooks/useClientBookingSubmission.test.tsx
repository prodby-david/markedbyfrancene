import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AxiosError, AxiosHeaders } from 'axios';
import { act, renderHook } from '@testing-library/react';
import type { ReactNode } from 'react';
import { MemoryRouter } from 'react-router';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { useClientBookingSubmission } from './useClientBookingSubmission';

const uploadMutateAsync = vi.fn();
const cancelMutateAsync = vi.fn();
const createMutateAsync = vi.fn();

vi.mock('./useClientBookingLifecycleMutations', () => ({
  useClientBookingLifecycleMutations: () => ({
    createBookingMutation: {
      mutateAsync: createMutateAsync,
      isPending: false,
    },
    cancelBookingMutation: {
      mutateAsync: cancelMutateAsync,
      isPending: false,
    },
  }),
}));

vi.mock('./useClientBookingMediaMutations', () => ({
  useClientBookingMediaMutations: () => ({
    uploadDepositProofMutation: {
      mutateAsync: uploadMutateAsync,
      isPending: false,
    },
  }),
}));

function makeExpiredHoldAxiosError(): AxiosError {
  return new AxiosError(
    'Conflict',
    'ERR_BAD_REQUEST',
    undefined,
    undefined,
    {
      status: 409,
      statusText: 'Conflict',
      headers: {},
      config: { headers: new AxiosHeaders() },
      data: {
        message: 'The booking hold has expired.',
        errors: {
          hold_expired: ['The deposit hold window for this booking has elapsed.'],
        },
      },
    },
  );
}

describe('useClientBookingSubmission expired-hold recovery', () => {
  beforeEach(() => {
    uploadMutateAsync.mockReset();
    cancelMutateAsync.mockReset();
    createMutateAsync.mockReset();
  });

  function renderSubmissionHook(onHoldCancelledOrExpired: () => void) {
    const queryClient = new QueryClient();
    const wrapper = ({ children }: { children: ReactNode }) => (
      <QueryClientProvider client={queryClient}>
        <MemoryRouter>{children}</MemoryRouter>
      </QueryClientProvider>
    );

    return renderHook(
      () =>
        useClientBookingSubmission({
          effectiveService: null,
          availableAddons: [],
          addonQuantities: {},
          serviceAddress: '123 Rockwell Center, Makati City',
          selectedSlotUtc: null,
          clientNotes: '',
          estimatedOneWayFareCentavos: null,
          onHoldCreated: vi.fn(),
          onActiveHoldConflict: vi.fn(),
          onSlotConflict: vi.fn(),
          onHoldCancelledOrExpired,
        }),
      { wrapper },
    );
  }

  it('recovers to schedule when deposit submission receives hold_expired 409', async () => {
    const onHoldCancelledOrExpired = vi.fn();
    uploadMutateAsync.mockRejectedValueOnce(makeExpiredHoldAxiosError());
    const { result } = renderSubmissionHook(onHoldCancelledOrExpired);
    const file = new File(['png'], 'receipt.png', { type: 'image/png' });

    await act(async () => {
      await result.current.submitCheckoutDeposit('booking-1', {
        file,
        paymentReference: 'GCASH-111',
      });
    });

    expect(onHoldCancelledOrExpired).toHaveBeenCalledTimes(1);
  });

  it('recovers to schedule when hold cancellation receives hold_expired 409', async () => {
    const onHoldCancelledOrExpired = vi.fn();
    cancelMutateAsync.mockRejectedValueOnce(makeExpiredHoldAxiosError());
    const { result } = renderSubmissionHook(onHoldCancelledOrExpired);

    await act(async () => {
      await result.current.cancelCheckoutHold('booking-1');
    });

    expect(onHoldCancelledOrExpired).toHaveBeenCalledTimes(1);
  });

  it('rethrows non-expired errors during cancellation', async () => {
    const onHoldCancelledOrExpired = vi.fn();
    cancelMutateAsync.mockRejectedValueOnce(new Error('Network down'));
    const { result } = renderSubmissionHook(onHoldCancelledOrExpired);

    await expect(
      result.current.cancelCheckoutHold('booking-1'),
    ).rejects.toThrow('Network down');
    expect(onHoldCancelledOrExpired).not.toHaveBeenCalled();
  });
});
