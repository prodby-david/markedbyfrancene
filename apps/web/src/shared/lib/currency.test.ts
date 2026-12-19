import { describe, expect, it } from 'vitest';
import {
  formatDurationMinutes,
  formatPesoInputFromCentavos,
  formatPhpFromCentavos,
  parsePesosToCentavos,
} from './currency';

describe('currency utilities', () => {
  it('formats PHP currency amounts accurately from integer centavos', () => {
    expect(formatPhpFromCentavos(180000)).toBe('₱1,800');
    expect(formatPhpFromCentavos(180050)).toBe('₱1,800.50');
    expect(formatPhpFromCentavos(180000, { alwaysShowDecimals: true })).toBe(
      '₱1,800.00',
    );
    expect(formatPhpFromCentavos(-5000)).toBe('-₱50');
  });

  it('parses decimal PHP strings strictly within configured max bounds', () => {
    expect(parsePesosToCentavos('₱1,800.50')).toBe(180050);
    expect(parsePesosToCentavos('250')).toBe(25000);
    expect(parsePesosToCentavos('0.05')).toBe(5);
    expect(parsePesosToCentavos('abc')).toBeNull();
    expect(parsePesosToCentavos('-10')).toBeNull();
    expect(parsePesosToCentavos('10.123')).toBeNull();
    expect(
      parsePesosToCentavos('50000.01', { maxCentavos: 5_000_000 }),
    ).toBeNull();
    expect(parsePesosToCentavos('50000', { maxCentavos: 5_000_000 })).toBe(
      5_000_000,
    );
  });

  it('formats peso inputs and durations cleanly', () => {
    expect(formatPesoInputFromCentavos(180000)).toBe('1800');
    expect(formatPesoInputFromCentavos(180005)).toBe('1800.05');
    expect(formatDurationMinutes(45)).toBe('45 min');
    expect(formatDurationMinutes(60)).toBe('1 hr');
    expect(formatDurationMinutes(150)).toBe('2 hrs 30 min');
  });
});
