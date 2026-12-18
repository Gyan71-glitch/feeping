import { describe, expect, it } from 'vitest';
import { generateProKey, verifyProKey } from '../license';

describe('FeePing Pro License Key', () => {
  it('generates valid checksummed FP-PRO keys and verifies them case-insensitively', () => {
    const k1 = generateProKey('9876543210');
    const k2 = generateProKey('Shree Sai PG');
    expect(k1).toMatch(/^FP-PRO-[2-9A-HJ-NP-Z]{4}-[2-9A-HJ-NP-Z]{4}$/);
    expect(verifyProKey(k1)).toBe(true);
    expect(verifyProKey(`  ${k1.toLowerCase()}  `)).toBe(true);
    expect(verifyProKey(k2)).toBe(true);
    expect(k1).not.toBe(k2);
  });

  it('rejects tampered or random keys', () => {
    const k = generateProKey('test-user');
    const tampered = k.slice(0, -1) + (k.endsWith('2') ? '3' : '2');
    expect(verifyProKey(tampered)).toBe(false);
    expect(verifyProKey('FP-PRO-ABCD-EFGH')).toBe(false);
    expect(verifyProKey('')).toBe(false);
  });
});
