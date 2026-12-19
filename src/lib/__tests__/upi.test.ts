import { describe, expect, it } from 'vitest';
import {
  buildPaySlipUrl,
  buildPersonalizedDemoUrl,
  buildUpiUri,
  formatUpiAmount,
  isValidUpiId,
  parsePaySlipParams,
} from '../upi';

describe('isValidUpiId', () => {
  it('accepts valid NPCI UPI IDs', () => {
    expect(isValidUpiId('gyan@okicici')).toBe(true);
    expect(isValidUpiId('9876543210@ybl')).toBe(true);
    expect(isValidUpiId('shree.sai_pg-1@paytm')).toBe(true);
  });

  it('rejects malformed UPI IDs', () => {
    expect(isValidUpiId('')).toBe(false);
    expect(isValidUpiId('noatsign')).toBe(false);
    expect(isValidUpiId('a@b')).toBe(false);
    expect(isValidUpiId('bad..dots@okaxis')).toBe(false);
    expect(isValidUpiId('user@')).toBe(false);
    expect(isValidUpiId('@ybl')).toBe(false);
  });
});

describe('formatUpiAmount & buildUpiUri', () => {
  it('formats integer and decimal amounts accurately', () => {
    expect(formatUpiAmount(4500)).toBe('4500');
    expect(formatUpiAmount(1499.5)).toBe('1499.50');
    expect(() => formatUpiAmount(0)).toThrow();
    expect(() => formatUpiAmount(-10)).toThrow();
    expect(() => formatUpiAmount(150000)).toThrow();
  });

  it('builds a valid upi://pay URI with amount locked', () => {
    const uri = buildUpiUri({
      upiId: 'apex@okicici',
      payeeName: 'Apex Library',
      amount: 1500,
      note: 'Seat 12 Dec 2026',
      txnRef: 'FP202612',
    });
    expect(uri.startsWith('upi://pay?')).toBe(true);
    const parsed = new URL(uri);
    expect(parsed.searchParams.get('pa')).toBe('apex@okicici');
    expect(parsed.searchParams.get('pn')).toBe('Apex Library');
    expect(parsed.searchParams.get('am')).toBe('1500');
    expect(parsed.searchParams.get('cu')).toBe('INR');
    expect(parsed.searchParams.get('tn')).toBe('Seat 12 Dec 2026');
    expect(parsed.searchParams.get('tr')).toBe('FP202612');
  });

  it('throws on invalid UPI ID', () => {
    expect(() =>
      buildUpiUri({ upiId: 'invalid', payeeName: 'Test', amount: 500 })
    ).toThrow();
  });
});

describe('buildPaySlipUrl & parsePaySlipParams', () => {
  it('roundtrips compact ?d= pay slip parameters with zero & characters', () => {
    const url = buildPaySlipUrl('https://feeping.vercel.app', {
      pa: 'apex@okicici',
      pn: 'Apex Library',
      am: 1500,
      mn: 'Rohan Sharma',
      u: 'Seat 12',
      mo: 'Dec 2026',
      ph: '+91 98765 43210',
      note: 'Monthly Seat Fee',
    });
    expect(url).not.toContain('&');
    const parsedUrl = new URL(url);
    expect(parsedUrl.pathname).toBe('/pay/');
    expect(parsedUrl.searchParams.has('d')).toBe(true);

    const { data, error } = parsePaySlipParams(parsedUrl.searchParams);
    expect(error).toBeNull();
    expect(data).toEqual({
      pa: 'apex@okicici',
      pn: 'Apex Library',
      am: 1500,
      mn: 'Rohan Sharma',
      u: 'Seat 12',
      mo: 'Dec 2026',
      ph: '9876543210',
      note: 'Monthly Seat Fee',
    });
  });

  it('still supports legacy ?pa=...&am=... query params', () => {
    const { data, error } = parsePaySlipParams(
      new URLSearchParams('pa=apex@okicici&pn=Apex+Library&am=1500&mn=Rohan')
    );
    expect(error).toBeNull();
    expect(data?.pa).toBe('apex@okicici');
    expect(data?.am).toBe(1500);
    expect(data?.mn).toBe('Rohan');
  });

  it('builds personalized demo URL with zero & and encoded parens', () => {
    const url = buildPersonalizedDemoUrl(
      'https://gyan71-glitch.github.io/feeping',
      'Reading Hall (The Self Study Centre)',
      'library'
    );
    expect(url).not.toContain('&');
    expect(url).not.toContain('(');
    expect(url).not.toContain(')');
    expect(url).toContain('/app/?demo=library~');
  });

  it('returns clear error when params are missing or invalid', () => {
    expect(parsePaySlipParams(new URLSearchParams()).error).toBeTruthy();
    expect(
      parsePaySlipParams(new URLSearchParams('d=not-valid-base64!!!')).error
    ).toBeTruthy();
    expect(
      parsePaySlipParams(new URLSearchParams('pa=bad&pn=Test&am=500')).error
    ).toContain('UPI ID');
    expect(
      parsePaySlipParams(new URLSearchParams('pa=ok@ybl&pn=Test&am=0')).error
    ).toContain('amount');
  });
});
