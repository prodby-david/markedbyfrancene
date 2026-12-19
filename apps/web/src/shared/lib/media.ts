export function openExternalUrl(url: string): void {
  const popup = window.open(url, '_blank');
  if (popup) {
    popup.opener = null;
  }
}

export async function openExternalUrlWithPreopen(
  fetchUrl: () => Promise<string>,
): Promise<void> {
  const popup = window.open('about:blank', '_blank');
  if (popup) {
    popup.opener = null;
  }
  try {
    const url = await fetchUrl();
    if (popup && !popup.closed) {
      popup.location.replace(url);
      return;
    }
    openExternalUrl(url);
  } catch (error) {
    if (popup && !popup.closed) {
      popup.close();
    }
    throw error;
  }
}
