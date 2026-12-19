import { afterEach, describe, expect, it, vi } from 'vitest';
import { openExternalUrl, openExternalUrlWithPreopen } from './media';

describe('media external window helpers', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('nulls opener on direct external opens', () => {
    const fakePopup = {
      opener: window,
    } as unknown as Window;
    const openSpy = vi.spyOn(window, 'open').mockReturnValue(fakePopup);

    openExternalUrl('https://storage.example.test/signed-file.png');

    expect(openSpy).toHaveBeenCalledWith(
      'https://storage.example.test/signed-file.png',
      '_blank',
    );
    expect(fakePopup.opener).toBeNull();
  });

  it('pre-opens about:blank, clears opener, and calls location.replace once resolved', async () => {
    const replaceMock = vi.fn();
    const closeMock = vi.fn();
    const fakePopup = {
      opener: window,
      closed: false,
      location: { replace: replaceMock },
      close: closeMock,
    } as unknown as Window;

    const openSpy = vi.spyOn(window, 'open').mockReturnValue(fakePopup);

    await openExternalUrlWithPreopen(
      async () => 'https://private.example.test/receipt.png',
    );

    expect(openSpy).toHaveBeenCalledWith('about:blank', '_blank');
    expect(fakePopup.opener).toBeNull();
    expect(replaceMock).toHaveBeenCalledWith(
      'https://private.example.test/receipt.png',
    );
    expect(closeMock).not.toHaveBeenCalled();
  });

  it('closes pre-opened popup when signed URL lookup fails', async () => {
    const closeMock = vi.fn();
    const fakePopup = {
      opener: window,
      closed: false,
      location: { replace: vi.fn() },
      close: closeMock,
    } as unknown as Window;

    vi.spyOn(window, 'open').mockReturnValue(fakePopup);

    await expect(
      openExternalUrlWithPreopen(async () => {
        throw new Error('Presign failed');
      }),
    ).rejects.toThrow('Presign failed');

    expect(fakePopup.opener).toBeNull();
    expect(closeMock).toHaveBeenCalledTimes(1);
  });
});
