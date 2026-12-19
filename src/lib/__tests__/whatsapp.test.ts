import { describe, expect, it } from 'vitest';
import { buildOutreachPitch, buildReminderMessage, buildWhatsAppUrl } from '../whatsapp';
import { buildPersonalizedDemoUrl } from '../upi';

describe('buildReminderMessage', () => {
  const base = {
    businessName: 'Apex Study Library',
    memberName: 'Aman Yadav',
    unitLabel: 'Seat 12',
    amount: 1500,
    monthLabel: 'Dec 2026',
    dueDay: 5,
    payUrl: 'https://feeping.app/pay?pa=apex@ybl&am=1500',
  };

  it('generates English, Hinglish, and Hindi messages containing amount & payUrl', () => {
    const en = buildReminderMessage({ ...base, lang: 'en', tone: 'polite' });
    const hinglish = buildReminderMessage({ ...base, lang: 'hinglish', tone: 'overdue' });
    const hi = buildReminderMessage({ ...base, lang: 'hi', tone: 'polite' });

    expect(en).toContain('₹1,500');
    expect(en).toContain(base.payUrl);
    expect(hinglish).toContain('Namaste Aman Yadav ji');
    expect(hinglish).toContain('pending hai');
    expect(hi).toContain('नमस्ते Aman Yadav जी');
    expect(hi).toContain('₹1,500');
  });
});

describe('buildWhatsAppUrl', () => {
  it('creates a valid wa.me URL with 91 country code', () => {
    const url = buildWhatsAppUrl('+91 98765 43210', 'Hello ₹500');
    expect(url.startsWith('https://wa.me/919876543210?text=')).toBe(true);
    expect(decodeURIComponent(url.split('?text=')[1])).toBe('Hello ₹500');
  });

  it('throws on invalid Indian mobile number', () => {
    expect(() => buildWhatsAppUrl('12345', 'Hi')).toThrow();
  });
});

describe('buildOutreachPitch', () => {
  it('includes personalized demo URL and contains zero & characters (WhatsApp Desktop safe)', () => {
    const demoUrl = buildPersonalizedDemoUrl(
      'https://feeping.app',
      'Reading Hall (The Self Study Centre)',
      'library'
    );
    const pitchHinglish = buildOutreachPitch({
      ownerBizName: 'Reading Hall (The Self Study Centre)',
      vertical: 'library',
      demoUrl,
      lang: 'hinglish',
    });
    const pitchEn = buildOutreachPitch({
      ownerBizName: 'Reading Hall (The Self Study Centre)',
      vertical: 'library',
      demoUrl,
      lang: 'en',
    });

    expect(pitchHinglish).toContain(demoUrl);
    expect(pitchHinglish).not.toContain('&');
    expect(pitchEn).not.toContain('&');

    const waUrl = buildWhatsAppUrl('9891057677', pitchHinglish);
    expect(waUrl).not.toContain('%26');
    expect(waUrl).not.toContain('(');
    expect(waUrl).not.toContain(')');
  });
});
