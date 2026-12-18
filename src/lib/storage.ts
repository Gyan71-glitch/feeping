import { AppState, BusinessVertical, Member } from './types';
import { getCurrentBillingMonth, generateReceiptNumber } from './billing';
import { VERTICALS } from './verticals';
import { verifyProKey } from './license';

export const STORAGE_KEY = 'feeping_state_v1';
export const FREE_MEMBER_LIMIT = 10;

export function buildDemoState(
  bizName?: string,
  vertical: BusinessVertical = 'pg',
  upiId?: string
): AppState {
  const cfg = VERTICALS[vertical] ?? VERTICALS.pg;
  const currentMonth = getCurrentBillingMonth();
  const nowIso = new Date().toISOString();

  const members: Member[] = [];
  const payments = [];

  for (let i = 0; i < cfg.sampleMembers.length; i += 1) {
    const sample = cfg.sampleMembers[i];
    const memberId = `demo-m-${i + 1}`;
    const isPaid = Boolean(sample.paidRatio);
    let paymentId: string | null = null;

    if (isPaid) {
      paymentId = `demo-p-${i + 1}`;
      payments.push({
        id: paymentId,
        receiptNumber: generateReceiptNumber(payments.length),
        memberId,
        memberName: sample.name,
        unit: sample.unit,
        month: currentMonth,
        amount: sample.feeAmount,
        mode: 'UPI' as const,
        utrRef: `4352${109840 + i * 713}`,
        paidAt: nowIso,
      });
    }

    members.push({
      id: memberId,
      name: sample.name,
      phone: sample.phone,
      unit: sample.unit,
      feeAmount: sample.feeAmount,
      dueDay: sample.dueDay,
      lastPaidMonth: isPaid ? currentMonth : null,
      lastPaymentId: paymentId,
      createdAt: nowIso,
    });
  }

  return {
    profile: {
      name: bizName?.trim() || cfg.defaultBizName,
      vertical,
      upiId: upiId?.trim() || 'demo.merchant@okicici',
      whatsappPhone: '9876543210',
      city: 'Bengaluru',
      receiptNote: 'Thank you for timely fee payment via UPI.',
    },
    members,
    payments,
    currentMonth,
    proKey: null,
    isPro: false,
  };
}

export function buildEmptyState(vertical: BusinessVertical = 'pg'): AppState {
  const cfg = VERTICALS[vertical] ?? VERTICALS.pg;
  return {
    profile: {
      name: cfg.defaultBizName,
      vertical,
      upiId: '',
      whatsappPhone: '',
      city: '',
      receiptNote: 'Thank you for timely payment.',
    },
    members: [],
    payments: [],
    currentMonth: getCurrentBillingMonth(),
    proKey: null,
    isPro: false,
  };
}

export function loadAppState(): AppState | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<AppState>;
    if (!parsed || !parsed.profile || !Array.isArray(parsed.members)) {
      return null;
    }
    const proKey = typeof parsed.proKey === 'string' ? parsed.proKey : null;
    const isPro = proKey ? verifyProKey(proKey) : false;

    return {
      profile: {
        name: parsed.profile.name || 'My FeePing Ledger',
        vertical: parsed.profile.vertical || 'pg',
        upiId: parsed.profile.upiId || '',
        whatsappPhone: parsed.profile.whatsappPhone || '',
        city: parsed.profile.city || '',
        receiptNote: parsed.profile.receiptNote || 'Thank you for timely payment.',
      },
      members: parsed.members,
      payments: Array.isArray(parsed.payments) ? parsed.payments : [],
      currentMonth: parsed.currentMonth || getCurrentBillingMonth(),
      proKey,
      isPro,
    };
  } catch {
    return null;
  }
}

export function saveAppState(state: AppState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors cleanly
  }
}

export function canAddMember(state: AppState): boolean {
  if (state.isPro) return true;
  return state.members.length < FREE_MEMBER_LIMIT;
}
