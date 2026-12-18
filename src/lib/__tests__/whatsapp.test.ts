import { describe, expect, it } from 'vitest';
import { buildOutreachPitch, buildReminderMessage, buildWhatsAppUrl } from '../whatsapp';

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
  it('includes the personalized demo URL and business name', () => {
    const pitch = buildOutreachPitch({
      ownerBizName: 'Sankalp Library',
      vertical: 'library',
      demoUrl: 'https://feeping.app/app?biz=Sankalp+Library&type=library',
      lang: 'hinglish',
    });
    expect(pitch).toContain('Sankalp Library');
    expect(pitch).toContain('https://feeping.app/app?biz=Sankalp+Library&type=library');
  });
});
