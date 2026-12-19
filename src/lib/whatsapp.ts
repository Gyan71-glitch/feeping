import { BusinessVertical, ReminderLang, ReminderTone } from './types';
import { formatINR, normalizeIndianPhone } from './billing';

export interface ReminderMessageInput {
  businessName: string;
  memberName: string;
  unitLabel: string;
  amount: number;
  monthLabel: string;
  dueDay: number;
  payUrl?: string;
  upiId?: string;
  lang: ReminderLang;
  tone: ReminderTone;
}

export function buildReminderMessage(input: ReminderMessageInput): string {
  const amountStr = formatINR(input.amount);
  const biz = input.businessName.trim() || 'Our Center';
  const unitPart = input.unitLabel ? ` (${input.unitLabel})` : '';
  const payLineEn = input.payUrl
    ? `Pay directly via UPI (0% fee): ${input.payUrl}`
    : input.upiId
      ? `Pay via UPI ID: ${input.upiId}`
      : 'Please pay via UPI.';
  const payLineHinglish = input.payUrl
    ? `Direct UPI link se pay karein: ${input.payUrl}`
    : input.upiId
      ? `UPI ID par pay karein: ${input.upiId}`
      : 'Kripya UPI se payment karein.';
  const payLineHi = input.payUrl
    ? `सीधे UPI लिंक से भुगतान करें: ${input.payUrl}`
    : input.upiId
      ? `UPI ID पर भुगतान करें: ${input.upiId}`
      : 'कृपया UPI द्वारा भुगतान करें।';

  if (input.lang === 'hi') {
    if (input.tone === 'overdue') {
      return [
        `नमस्ते ${input.memberName} जी,`,
        `${biz}${unitPart} की ${input.monthLabel} की फीस ${amountStr} (${input.dueDay} तारीख तक देय) अभी बकाया है।`,
        payLineHi,
        `भुगतान के बाद कृपया स्क्रीनशॉट भेजें। धन्यवाद!`,
      ].join('\n');
    }
    return [
      `नमस्ते ${input.memberName} जी,`,
      `${biz}${unitPart} की ${input.monthLabel} की मासिक फीस ${amountStr} (नियत तारीख: ${input.dueDay}) का रिमाइंडर है।`,
      payLineHi,
      `पेमेंट के बाद स्क्रीनशॉट शेयर करें। धन्यवाद!`,
    ].join('\n');
  }

  if (input.lang === 'hinglish') {
    if (input.tone === 'overdue') {
      return [
        `Namaste ${input.memberName} ji,`,
        `${biz}${unitPart} ki ${input.monthLabel} ki fee ${amountStr} (due date ${input.dueDay}) abhi pending hai.`,
        payLineHinglish,
        `Payment ke baad screenshot bhej dijiye. Thank you!`,
      ].join('\n');
    }
    return [
      `Namaste ${input.memberName} ji,`,
      `${biz}${unitPart} ki ${input.monthLabel} ki fee ${amountStr} (due date ${input.dueDay}) ka gentle reminder hai.`,
      payLineHinglish,
      `Pay karke screenshot share kar dijiye. Dhanyavaad!`,
    ].join('\n');
  }

  if (input.tone === 'overdue') {
    return [
      `Hi ${input.memberName},`,
      `Your ${input.monthLabel} fee of ${amountStr} for ${biz}${unitPart} was due on day ${input.dueDay} and is currently pending.`,
      payLineEn,
      `Kindly share the screenshot once paid. Thank you!`,
    ].join('\n');
  }

  return [
    `Hi ${input.memberName},`,
    `Gentle reminder: your ${input.monthLabel} fee of ${amountStr} for ${biz}${unitPart} is due by day ${input.dueDay}.`,
    payLineEn,
    `Please reply with the payment screenshot for your receipt. Thank you!`,
  ].join('\n');
}

export function buildWhatsAppUrl(phoneInput: string, message: string): string {
  const phone10 = normalizeIndianPhone(phoneInput);
  if (!phone10) {
    throw new Error('Invalid 10-digit Indian WhatsApp number.');
  }
  const encoded = encodeURIComponent(message).replace(/[()]/g, (c) =>
    '%' + c.charCodeAt(0).toString(16).toUpperCase()
  );
  return `https://wa.me/91${phone10}?text=${encoded}`;
}

const VERTICAL_NOUN: Record<BusinessVertical, string> = {
  pg: 'PG / Hostel',
  library: 'Reading Library',
  gym: 'Gym',
  tuition: 'Coaching / Tuition',
  tiffin: 'Tiffin Service',
};

export function buildOutreachPitch(params: {
  ownerBizName: string;
  vertical: BusinessVertical;
  demoUrl: string;
  lang: 'hinglish' | 'en';
}): string {
  const biz = (params.ownerBizName.trim() || 'aapke center').replace(/&/g, 'and');
  const noun = VERTICAL_NOUN[params.vertical];

  if (params.lang === 'en') {
    return [
      `Hello! I saw ${biz} on Google Maps.`,
      `I built a zero-commission UPI fee and WhatsApp reminder ledger specifically for ${noun} owners — no 2% gateway fee, exact amount-locked UPI QR, 1-click Hindi/English reminders, and instant PDF receipts.`,
      `I prepared a live interactive preview with "${biz}" preloaded so you can test it in 20 seconds (no signup needed):`,
      params.demoUrl,
      `Free for up to 10 members, and ₹499 one-time lifetime Pro (or ₹1,499 if you want me to import your whole sheet and set it up for you today). Want a quick 2-min walkthrough?`,
    ].join('\n\n');
  }

  return [
    `Namaste! Maine Google Maps par ${biz} dekha.`,
    `${noun} owners ke liye ek simple zero-commission UPI fee aur WhatsApp reminder tool banaya hai — isme exact amount-locked UPI QR banta hai (koi kam amount nahi bhej payega), 1-click Hindi/English WhatsApp reminder jaata hai, aur instant PDF receipt milti hai.`,
    `Maine "${biz}" ke naam se ek live demo link ready kiya hai — bina login ke 20 second mein test kar sakte ho:`,
    params.demoUrl,
    `10 members tak bilkul FREE hai, aur Lifetime Pro sirf ₹499 one-time hai (koi monthly subscription nahi). Agar chahein toh main aapki puri list import karke aaj hi setup kar du. Kaisa laga demo?`,
  ].join('\n\n');
}
