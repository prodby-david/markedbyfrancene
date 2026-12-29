import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { ClientBooking } from '../../../../shared/types/client.types';
import { BookPaymentStep } from './BookPaymentStep';

function makeHoldBooking(overrides: Partial<ClientBooking> = {}): ClientBooking {
  const expiresAt = new Date(Date.now() + 14 * 60 * 1000).toISOString();

  return {
    id: '11111111-1111-4111-8111-111111111111',
    reference_code: 'MBF-150001',
    service_id: '22222222-2222-4222-8222-222222222222',
    service_name_snapshot: 'Soft Glam Makeup',
    service_address: '123 Rockwell Center, Makati City',
    client_notes: null,
    start_at: '2026-12-28T01:00:00Z',
    end_at: '2026-12-28T02:30:00Z',
    total_duration_minutes: 90,
    base_price_centavos: 180000,
    addons_total_centavos: 0,
    estimated_one_way_fare_centavos: null,
    travel_fee_centavos: 0,
    travel_fee_confirmed_at: null,
    total_centavos: 180000,
    deposit_required_centavos: 90000,
    status: 'pending_deposit',
    hold_expires_at: expiresAt,
    cancellation_reason: null,
    addons: [],
    deposit_proofs: [],
    inspo_media: [],
    created_at: new Date().toISOString(),
    ...overrides,
  };
}

describe('BookPaymentStep', () => {
  afterEach(() => {
    cleanup();
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('displays 15-minute checkout countdown, validates fields, and submits deposit receipt', async () => {
    const user = userEvent.setup();
    const onSubmitDeposit = vi.fn().mockResolvedValue(undefined);
    const onCancelHold = vi.fn().mockResolvedValue(undefined);
    const onPickDifferentSlot = vi.fn();

    render(
      <BookPaymentStep
        booking={makeHoldBooking()}
        isSubmittingDeposit={false}
        isCancellingHold={false}
        onSubmitDeposit={onSubmitDeposit}
        onCancelHold={onCancelHold}
        onPickDifferentSlot={onPickDifferentSlot}
      />,
    );

    expect(screen.getByText('MBF-150001')).toBeTruthy();
    expect(screen.getByText('₱900')).toBeTruthy();
    expect(screen.getByText(/Lock expires in/i)).toBeTruthy();

    await user.click(
      screen.getByRole('button', { name: /Submit deposit receipt/i }),
    );
    expect(screen.getByRole('alert').textContent).toContain(
      'Enter your bank or e-wallet transfer reference number.',
    );
    expect(onSubmitDeposit).not.toHaveBeenCalled();

    await user.type(
      screen.getByLabelText(/Payment reference number/i),
      'GCASH-998877',
    );
    await user.click(
      screen.getByRole('button', { name: /Submit deposit receipt/i }),
    );
    expect(screen.getByRole('alert').textContent).toContain(
      'Select your receipt screenshot or PDF file first.',
    );

    const pngFile = new File(['png-bytes'], 'receipt.png', {
      type: 'image/png',
    });
    const fileInput = screen.getByLabelText(/Select receipt image or PDF/i);
    await user.upload(fileInput, pngFile);

    await user.click(
      screen.getByRole('button', { name: /Submit deposit receipt/i }),
    );

    expect(onSubmitDeposit).toHaveBeenCalledWith({
      file: pngFile,
      paymentReference: 'GCASH-998877',
    });
  });

  it('renders expired checkout lock state and calls onPickDifferentSlot', async () => {
    const user = userEvent.setup();
    const onPickDifferentSlot = vi.fn();
    const expiredAt = new Date(Date.now() - 60_000).toISOString();

    render(
      <BookPaymentStep
        booking={makeHoldBooking({ hold_expires_at: expiredAt })}
        isSubmittingDeposit={false}
        isCancellingHold={false}
        onSubmitDeposit={vi.fn()}
        onCancelHold={vi.fn()}
        onPickDifferentSlot={onPickDifferentSlot}
      />,
    );

    expect(screen.getByText('15-minute checkout lock expired')).toBeTruthy();
    await user.click(
      screen.getByRole('button', { name: /Pick a new time slot/i }),
    );
    expect(onPickDifferentSlot).toHaveBeenCalledTimes(1);
  });

  it('displays configured GCash, bank, and QR instructions and copies account numbers', async () => {
    const user = userEvent.setup();
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText },
      configurable: true,
    });

    render(
      <BookPaymentStep
        booking={makeHoldBooking({
          deposit_payment: {
            channels: [
              {
                label: 'GCash',
                account_name: 'Francene Artist',
                account_number: '0917 000 0000',
              },
              {
                label: 'BPI',
                account_name: 'Francene Artist',
                account_number: '1234 5678 90',
              },
            ],
            qr_image_url: 'https://cdn.example.test/deposit-qr.png',
          },
        })}
        isSubmittingDeposit={false}
        isCancellingHold={false}
        onSubmitDeposit={vi.fn()}
        onCancelHold={vi.fn()}
        onPickDifferentSlot={vi.fn()}
      />,
    );

    expect(screen.getByText('GCash')).toBeTruthy();
    expect(screen.getByText('0917 000 0000')).toBeTruthy();
    expect(screen.getByText('BPI')).toBeTruthy();
    expect(screen.getByText('1234 5678 90')).toBeTruthy();

    const qrImg = screen.getByRole('img', {
      name: /Deposit payment QR code/i,
    });
    expect(qrImg.getAttribute('src')).toBe(
      'https://cdn.example.test/deposit-qr.png',
    );

    await user.click(
      screen.getByRole('button', { name: /Copy GCash account number/i }),
    );
    expect(writeText).toHaveBeenCalledWith('0917 000 0000');
  });

  it('shows fallback message when deposit payment instructions are not configured', () => {
    render(
      <BookPaymentStep
        booking={makeHoldBooking({ deposit_payment: null })}
        isSubmittingDeposit={false}
        isCancellingHold={false}
        onSubmitDeposit={vi.fn()}
        onCancelHold={vi.fn()}
        onPickDifferentSlot={vi.fn()}
      />,
    );

    expect(
      screen.getByText(/Deposit transfer details are not listed yet/i),
    ).toBeTruthy();
  });
});
