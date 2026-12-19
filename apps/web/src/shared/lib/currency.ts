export function formatPhpFromCentavos(
  centavos: number,
  options?: { alwaysShowDecimals?: boolean },
): string {
  const isNegative = centavos < 0;
  const absolute = Math.abs(Math.trunc(centavos));
  const pesos = Math.floor(absolute / 100);
  const remainder = absolute % 100;

  const formattedPesos = pesos.toLocaleString('en-PH');
  const shouldShowDecimals = Boolean(options?.alwaysShowDecimals) || remainder !== 0;
  const decimalPart = shouldShowDecimals
    ? `.${String(remainder).padStart(2, '0')}`
    : '';

  return `${isNegative ? '-' : ''}₱${formattedPesos}${decimalPart}`;
}

export function formatDurationMinutes(minutes: number): string {
  const safeMinutes = Math.max(0, Math.trunc(minutes));
  const hours = Math.floor(safeMinutes / 60);
  const mins = safeMinutes % 60;

  if (hours === 0) {
    return `${mins} min`;
  }

  if (mins === 0) {
    return hours === 1 ? '1 hr' : `${hours} hrs`;
  }

  const hourLabel = hours === 1 ? '1 hr' : `${hours} hrs`;
  return `${hourLabel} ${mins} min`;
}

export function formatPesoInputFromCentavos(centavos: number): string {
  const safe = Math.max(0, Math.trunc(centavos));
  const pesos = Math.floor(safe / 100);
  const remainder = safe % 100;
  if (remainder === 0) {
    return String(pesos);
  }
  return `${pesos}.${String(remainder).padStart(2, '0')}`;
}

export function parsePesosToCentavos(
  raw: string,
  options?: { maxCentavos?: number },
): number | null {
  const normalized = raw.replace(/[₱,\s]/g, '').trim();
  if (!normalized || !/^\d+(?:\.\d{1,2})?$/.test(normalized)) {
    return null;
  }
  const [pesoPart, centPart = ''] = normalized.split('.');
  const pesos = Number.parseInt(pesoPart, 10);
  const cents = Number.parseInt(centPart.padEnd(2, '0'), 10);
  if (!Number.isFinite(pesos) || !Number.isFinite(cents)) {
    return null;
  }
  const total = pesos * 100 + cents;
  if (!Number.isSafeInteger(total) || total < 0) {
    return null;
  }
  if (options?.maxCentavos !== undefined && total > options.maxCentavos) {
    return null;
  }
  return total;
}
