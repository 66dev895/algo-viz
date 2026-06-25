import { describe, expect, it } from 'vitest';
import { parseIntegerInput, parseNumberArrayInput } from '../utils/inputParser';

describe('inputParser', () => {
  it('parses comma separated number arrays', () => {
    expect(parseNumberArrayInput('5, 3, 8, 1, 2')).toEqual({
      ok: true,
      value: [5, 3, 8, 1, 2],
    });
  });

  it('parses bracketed number arrays only when brackets match', () => {
    expect(parseNumberArrayInput('[5, 3, 8]')).toEqual({
      ok: true,
      value: [5, 3, 8],
    });
    expect(parseNumberArrayInput('[5, 3, 8')).toMatchObject({
      ok: false,
      level: 'error',
    });
    expect(parseNumberArrayInput('5, 3, 8]')).toMatchObject({
      ok: false,
      level: 'error',
    });
  });

  it('rejects malformed number arrays', () => {
    expect(parseNumberArrayInput('5, x, 2')).toMatchObject({
      ok: false,
      level: 'error',
    });
  });

  it('rejects negative and non-finite array values', () => {
    expect(parseNumberArrayInput('5, -1, 2')).toMatchObject({
      ok: false,
      level: 'error',
    });
    expect(parseNumberArrayInput('5, Infinity, 2')).toMatchObject({
      ok: false,
      level: 'error',
    });
  });

  it('allows exactly 50 array items and warns above 50', () => {
    const fifty = Array.from({ length: 50 }, (_, index) => index + 1).join(',');
    const fiftyOne = `${fifty},51`;
    expect(parseNumberArrayInput(fifty)).toMatchObject({ ok: true });
    expect(parseNumberArrayInput(fiftyOne)).toMatchObject({
      ok: false,
      level: 'warning',
    });
  });

  it('parses bounded positive integers', () => {
    expect(parseIntegerInput('4', { min: 1, max: 8, label: 'N' })).toEqual({
      ok: true,
      value: 4,
    });
  });

  it('rejects blank and decimal integer input', () => {
    expect(parseIntegerInput('', { min: 0, max: 8, label: 'N' })).toMatchObject({
      ok: false,
      level: 'error',
    });
    expect(parseIntegerInput('4.5', { min: 1, max: 8, label: 'N' })).toMatchObject({
      ok: false,
      level: 'error',
    });
  });

  it('rejects integers outside range', () => {
    expect(parseIntegerInput('9', { min: 1, max: 8, label: 'N' })).toMatchObject({
      ok: false,
      level: 'warning',
    });
  });
});
