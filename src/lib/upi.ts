import { PaySlipData } from './types';
import { normalizeIndianPhone } from './billing';

const UPI_VPA_REGEX = /^[a-zA-Z0-9._-]{2,256}@[a-zA-Z0-9]{2,64}$/;
export const MAX_UPI_AMOUNT_INR = 100000;

export function isValidUpiId(vpa: string): boolean {
  const trimmed = vpa.trim();
  if (!trimmed || trimmed.includes('..')) return false;
  return UPI_VPA_REGEX.test(trimmed);
}

export interface BuildUpiUriInput {
  upiId: string;
  payeeName: string;
  amount: number;
  note?: string;
  txnRef?: string;
}

function sanitizeText(value: string, maxLen: number): string {
  return value.replace(/[\r\n\t]+/g, ' ').trim().slice(0, maxLen);
}

export function formatUpiAmount(amount: number): string {
  if (!Number.isFinite(amount) || amount <= 0) {
    throw new Error('Amount must be greater than ₹0.');
  }
  if (amount > MAX_UPI_AMOUNT_INR) {
    throw new Error(`UPI single transaction limit is ₹${MAX_UPI_AMOUNT_INR.toLocaleString('en-IN')}.`);
  }
  const rounded = Math.round(amount * 100) / 100;
  return Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(2);
}

export function buildUpiUri(input: BuildUpiUriInput): string {
  const pa = input.upiId.trim();
  if (!isValidUpiId(pa)) {
    throw new Error('Enter a valid UPI ID (example: name@okicici or 9876543210@ybl).');
  }

  const am = formatUpiAmount(input.amount);
  const pn = sanitizeText(input.payeeName || 'FeePing Merchant', 50) || 'FeePing Merchant';
  const params = new URLSearchParams();
  params.set('pa', pa);
  params.set('pn', pn);
  params.set('am', am);
  params.set('cu', 'INR');

  if (input.note) {
    const tn = sanitizeText(input.note, 80);
    if (tn) params.set('tn', tn);
  }
  if (input.txnRef) {
    const tr = sanitizeText(input.txnRef, 35).replace(/[^a-zA-Z0-9_-]/g, '');
    if (tr) params.set('tr', tr);
  }

  return `upi://pay?${params.toString()}`;
}

export function getClientAppBaseUrl(): string {
  const basePath = process.env.NEXT_PUBLIC_BASE_PATH || '';
  if (typeof window !== 'undefined') {
    return `${window.location.origin}${basePath}`;
  }
  return `https://feeping.app${basePath}`;
}

export function buildPaySlipUrl(baseUrl: string, data: PaySlipData): string {
  const cleanBase = baseUrl.replace(/\/+$/, '');
  const params = new URLSearchParams();
  params.set('pa', data.pa.trim());
  params.set('pn', sanitizeText(data.pn, 60));
  params.set('am', formatUpiAmount(data.am));
  if (data.mn) params.set('mn', sanitizeText(data.mn, 60));
  if (data.u) params.set('u', sanitizeText(data.u, 40));
  if (data.mo) params.set('mo', sanitizeText(data.mo, 30));
  if (data.ph) {
    const phone = normalizeIndianPhone(data.ph);
    if (phone) params.set('ph', phone);
  }
  if (data.note) params.set('note', sanitizeText(data.note, 80));

  return `${cleanBase}/pay?${params.toString()}`;
}

type ParamRecord = URLSearchParams | Record<string, string | string[] | undefined>;

function readParam(source: ParamRecord, key: string): string {
  if (source instanceof URLSearchParams) {
    return source.get(key) ?? '';
  }
  const raw = source[key];
  if (Array.isArray(raw)) return raw[0] ?? '';
  return raw ?? '';
}

export function parsePaySlipParams(source: ParamRecord): {
  data: PaySlipData | null;
  error: string | null;
} {
  const pa = readParam(source, 'pa').trim();
  const pn = readParam(source, 'pn').trim();
  const amRaw = readParam(source, 'am').trim();

  if (!pa && !pn && !amRaw) {
    return {
      data: null,
      error: 'No payment details found in this link. Ask your PG, Library, Gym, or Tutor to share a valid FeePing link.',
    };
  }

  if (!isValidUpiId(pa)) {
    return {
      data: null,
      error: 'This payment slip has a missing or invalid Merchant UPI ID.',
    };
  }

  const amount = Number(amRaw);
  if (!Number.isFinite(amount) || amount <= 0 || amount > MAX_UPI_AMOUNT_INR) {
    return {
      data: null,
      error: 'This payment slip has an invalid fee amount.',
    };
  }

  const phRaw = readParam(source, 'ph').trim();
  const ph = phRaw ? normalizeIndianPhone(phRaw) ?? undefined : undefined;

  return {
    data: {
      pa,
      pn: sanitizeText(pn || 'FeePing Merchant', 60),
      am: Math.round(amount * 100) / 100,
      mn: sanitizeText(readParam(source, 'mn'), 60) || undefined,
      u: sanitizeText(readParam(source, 'u'), 40) || undefined,
      mo: sanitizeText(readParam(source, 'mo'), 30) || undefined,
      ph,
      note: sanitizeText(readParam(source, 'note'), 80) || undefined,
    },
    error: null,
  };
}
