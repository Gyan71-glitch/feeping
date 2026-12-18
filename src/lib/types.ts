export type BusinessVertical = 'pg' | 'library' | 'gym' | 'tuition' | 'tiffin';

export type MemberStatus = 'paid' | 'pending' | 'overdue';

export type PaymentMode = 'UPI' | 'Cash' | 'Bank';

export type ReminderLang = 'en' | 'hinglish' | 'hi';

export type ReminderTone = 'polite' | 'overdue';

export interface Member {
  id: string;
  name: string;
  phone: string; // 10-digit Indian mobile number
  unit: string; // e.g., Room 204, Seat 14, Morning Batch
  feeAmount: number;
  dueDay: number; // 1 - 28
  lastPaidMonth: string | null; // YYYY-MM
  lastPaymentId: string | null;
  createdAt: string;
}

export interface PaymentRecord {
  id: string;
  receiptNumber: string;
  memberId: string;
  memberName: string;
  unit: string;
  month: string; // YYYY-MM
  amount: number;
  mode: PaymentMode;
  utrRef: string;
  paidAt: string; // ISO timestamp
}

export interface BusinessProfile {
  name: string;
  vertical: BusinessVertical;
  upiId: string;
  whatsappPhone: string;
  city: string;
  receiptNote: string;
}

export interface AppState {
  profile: BusinessProfile;
  members: Member[];
  payments: PaymentRecord[];
  currentMonth: string; // YYYY-MM
  proKey: string | null;
  isPro: boolean;
}

export interface PaySlipData {
  pa: string; // Payee VPA (UPI ID)
  pn: string; // Payee Name
  am: number; // Locked Amount
  mn?: string; // Member Name
  u?: string; // Unit / Seat / Room
  mo?: string; // Billing Month label
  ph?: string; // Merchant WhatsApp 10-digit phone
  note?: string; // Payment note
}
