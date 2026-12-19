import { BusinessVertical, PaySlipData } from './types';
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

function encodeURIComponentRFC3986(str: string): string {
  return encodeURIComponent(str).replace(/[!'()*]/g, (c) =>
    '%' + c.charCodeAt(0).toString(16).toUpperCase()
  );
}

function toBase64Url(str: string): string {
  const bytes = new TextEncoder().encode(str);
  let binary = '';
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function fromBase64Url(b64: string): string {
  const normalized = b64.replace(/-/g, '+').replace(/_/g, '/');
  const padLen = (4 - (normalized.length % 4)) % 4;
  const padded = normalized + '='.repeat(padLen);
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new TextDecoder().decode(bytes);
}

export function buildPersonalizedDemoUrl(
  baseUrl: string,
  bizName: string,
  vertical: BusinessVertical
): string {
  const cleanBase = baseUrl.replace(/\/+$/, '');
  const cleanBiz = bizName.trim().replace(/&/g, 'and') || 'My Center';
  return `${cleanBase}/app/?demo=${encodeURIComponentRFC3986(`${vertical}~${cleanBiz}`)}`;
}

export function buildPaySlipUrl(baseUrl: string, data: PaySlipData): string {
  const cleanBase = baseUrl.replace(/\/+$/, '');
  const payload: Record<string, string | number> = {
    pa: data.pa.trim(),
    pn: sanitizeText(data.pn, 60),
    am: Number(formatUpiAmount(data.am)),
  };
  if (data.mn) payload.mn = sanitizeText(data.mn, 60);
  if (data.u) payload.u = sanitizeText(data.u, 40);
  if (data.mo) payload.mo = sanitizeText(data.mo, 30);
  if (data.ph) {
    const phone = normalizeIndianPhone(data.ph);
    if (phone) payload.ph = phone;
  }
  if (data.note) payload.note = sanitizeText(data.note, 80);

  return `${cleanBase}/pay/?d=${toBase64Url(JSON.stringify(payload))}`;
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
  let pa = '';
  let pn = '';
  let amRaw = '';
  let mn = '';
  let u = '';
  let mo = '';
  let phRaw = '';
  let note = '';

  const compact = readParam(source, 'd').trim();
  if (compact) {
    try {
      const decoded = JSON.parse(fromBase64Url(compact)) as Record<string, unknown>;
      pa = typeof decoded.pa === 'string' ? decoded.pa.trim() : '';
      pn = typeof decoded.pn === 'string' ? decoded.pn.trim() : '';
      amRaw = decoded.am !== undefined && decoded.am !== null ? String(decoded.am).trim() : '';
      mn = typeof decoded.mn === 'string' ? decoded.mn : '';
      u = typeof decoded.u === 'string' ? decoded.u : '';
      mo = typeof decoded.mo === 'string' ? decoded.mo : '';
      phRaw = typeof decoded.ph === 'string' ? decoded.ph.trim() : '';
      note = typeof decoded.note === 'string' ? decoded.note : '';
    } catch {
      return {
        data: null,
        error: 'This payment slip link is corrupted or incomplete.',
      };
    }
  } else {
    pa = readParam(source, 'pa').trim();
    pn = readParam(source, 'pn').trim();
    amRaw = readParam(source, 'am').trim();
    mn = readParam(source, 'mn');
    u = readParam(source, 'u');
    mo = readParam(source, 'mo');
    phRaw = readParam(source, 'ph').trim();
    note = readParam(source, 'note');
  }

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

  const ph = phRaw ? normalizeIndianPhone(phRaw) ?? undefined : undefined;

  return {
    data: {
      pa,
      pn: sanitizeText(pn || 'FeePing Merchant', 60),
      am: Math.round(amount * 100) / 100,
      mn: sanitizeText(mn, 60) || undefined,
      u: sanitizeText(u, 40) || undefined,
      mo: sanitizeText(mo, 30) || undefined,
      ph,
      note: sanitizeText(note, 80) || undefined,
    },
    error: null,
  };
}
