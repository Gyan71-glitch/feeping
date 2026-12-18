import { Member, MemberStatus } from './types';

const MONTHS_SHORT = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
];

export function formatINR(amount: number): string {
  if (!Number.isFinite(amount)) return '₹0';
  const sign = amount < 0 ? '-' : '';
  const abs = Math.abs(amount);
  const formatted = new Intl.NumberFormat('en-IN', {
    maximumFractionDigits: Number.isInteger(abs) ? 0 : 2,
    minimumFractionDigits: Number.isInteger(abs) ? 0 : 2,
  }).format(abs);
  return `${sign}₹${formatted}`;
}

export function normalizeIndianPhone(input: string): string | null {
  const digits = input.replace(/\D/g, '');
  let clean = digits;
  if (clean.length === 12 && clean.startsWith('91')) {
    clean = clean.slice(2);
  } else if (clean.length === 11 && clean.startsWith('0')) {
    clean = clean.slice(1);
  }
  if (/^[6-9]\d{9}$/.test(clean)) {
    return clean;
  }
  return null;
}

export function getCurrentBillingMonth(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  return `${year}-${month}`;
}

export function getNextBillingMonth(ym: string): string {
  const match = /^(\d{4})-(\d{2})$/.exec(ym.trim());
  if (!match) return getCurrentBillingMonth();
  let year = Number(match[1]);
  let month = Number(match[2]) + 1;
  if (month > 12) {
    month = 1;
    year += 1;
  }
  return `${year}-${String(month).padStart(2, '0')}`;
}

export function formatBillingMonthLabel(ym: string): string {
  const match = /^(\d{4})-(\d{2})$/.exec(ym.trim());
  if (!match) return ym;
  const year = match[1];
  const monthIdx = Number(match[2]) - 1;
  const name = MONTHS_SHORT[monthIdx] ?? match[2];
  return `${name} ${year}`;
}

export function getMemberStatus(
  member: Pick<Member, 'lastPaidMonth' | 'dueDay'>,
  currentMonth: string,
  todayDay: number
): MemberStatus {
  if (member.lastPaidMonth === currentMonth) {
    return 'paid';
  }
  if (todayDay > member.dueDay) {
    return 'overdue';
  }
  return 'pending';
}

export interface DashboardStats {
  totalMembers: number;
  totalExpected: number;
  collectedAmount: number;
  pendingAmount: number;
  overdueAmount: number;
  paidCount: number;
  pendingCount: number;
  overdueCount: number;
  collectionRate: number;
}

export function computeDashboardStats(
  members: Member[],
  currentMonth: string,
  todayDay: number
): DashboardStats {
  let totalExpected = 0;
  let collectedAmount = 0;
  let pendingAmount = 0;
  let overdueAmount = 0;
  let paidCount = 0;
  let pendingCount = 0;
  let overdueCount = 0;

  for (const member of members) {
    const fee = Math.max(0, Number(member.feeAmount) || 0);
    totalExpected += fee;
    const status = getMemberStatus(member, currentMonth, todayDay);
    if (status === 'paid') {
      collectedAmount += fee;
      paidCount += 1;
    } else if (status === 'overdue') {
      overdueAmount += fee;
      overdueCount += 1;
    } else {
      pendingAmount += fee;
      pendingCount += 1;
    }
  }

  const collectionRate =
    totalExpected > 0 ? Math.round((collectedAmount / totalExpected) * 100) : 0;

  return {
    totalMembers: members.length,
    totalExpected,
    collectedAmount,
    pendingAmount,
    overdueAmount,
    paidCount,
    pendingCount,
    overdueCount,
    collectionRate,
  };
}

export function generateReceiptNumber(existingCount: number, year: number = new Date().getFullYear()): string {
  const seq = String(Math.max(0, existingCount) + 1).padStart(4, '0');
  return `FP-${year}-${seq}`;
}

function splitCsvRow(line: string): string[] {
  const result: string[] = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i += 1) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i += 1;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === ',' && !inQuotes) {
      result.push(current.trim());
      current = '';
    } else {
      current += ch;
    }
  }
  result.push(current.trim());
  return result;
}

export type NewMemberInput = Omit<Member, 'id' | 'createdAt' | 'lastPaidMonth' | 'lastPaymentId'>;

export function parseMembersCsv(csvText: string): {
  members: NewMemberInput[];
  errors: string[];
} {
  const lines = csvText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  if (lines.length === 0) {
    return { members: [], errors: ['CSV is empty.'] };
  }

  const members: NewMemberInput[] = [];
  const errors: string[] = [];

  const firstCols = splitCsvRow(lines[0]).map((c) => c.toLowerCase());
  const hasHeader =
    firstCols.some((c) => c.includes('name')) ||
    firstCols.some((c) => c.includes('phone') || c.includes('mobile'));

  const startIdx = hasHeader ? 1 : 0;

  for (let idx = startIdx; idx < lines.length; idx += 1) {
    const rowNum = idx + 1;
    const cols = splitCsvRow(lines[idx]);
    if (cols.length < 4) {
      errors.push(`Row ${rowNum}: expected at least 4 columns (Name, Phone, Room/Unit, Fee).`);
      continue;
    }

    const name = cols[0].trim();
    const phone = normalizeIndianPhone(cols[1]);
    const unit = cols[2].trim() || 'General';
    const fee = Number(cols[3].replace(/[₹,\s]/g, ''));
    const dueRaw = cols[4] ? Number(cols[4]) : 5;
    const dueDay = Number.isFinite(dueRaw) ? Math.min(28, Math.max(1, Math.round(dueRaw))) : 5;

    if (!name) {
      errors.push(`Row ${rowNum}: name is required.`);
      continue;
    }
    if (!phone) {
      errors.push(`Row ${rowNum} (${name}): invalid 10-digit Indian mobile number "${cols[1]}".`);
      continue;
    }
    if (!Number.isFinite(fee) || fee <= 0 || fee > 100000) {
      errors.push(`Row ${rowNum} (${name}): fee must be between ₹1 and ₹1,00,000.`);
      continue;
    }

    members.push({
      name,
      phone,
      unit,
      feeAmount: Math.round(fee),
      dueDay,
    });
  }

  return { members, errors };
}

function escapeCsvCell(value: string | number): string {
  const str = String(value);
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function exportMembersCsv(
  members: Member[],
  currentMonth: string,
  todayDay: number
): string {
  const header = ['Name', 'Phone', 'Unit', 'FeeINR', 'DueDay', 'Status', 'LastPaidMonth'];
  const rows = members.map((m) => [
    escapeCsvCell(m.name),
    escapeCsvCell(m.phone),
    escapeCsvCell(m.unit),
    escapeCsvCell(m.feeAmount),
    escapeCsvCell(m.dueDay),
    escapeCsvCell(getMemberStatus(m, currentMonth, todayDay).toUpperCase()),
    escapeCsvCell(m.lastPaidMonth ?? ''),
  ]);
  return [header.join(','), ...rows.map((r) => r.join(','))].join('\n');
}
