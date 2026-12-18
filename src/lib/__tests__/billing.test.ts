import { describe, expect, it } from 'vitest';
import {
  computeDashboardStats,
  exportMembersCsv,
  formatBillingMonthLabel,
  formatINR,
  generateReceiptNumber,
  getMemberStatus,
  getNextBillingMonth,
  normalizeIndianPhone,
  parseMembersCsv,
} from '../billing';
import { Member } from '../types';

describe('formatINR', () => {
  it('formats Indian numbering system with ₹', () => {
    expect(formatINR(0)).toBe('₹0');
    expect(formatINR(499)).toBe('₹499');
    expect(formatINR(125000)).toBe('₹1,25,000');
    expect(formatINR(1499.5)).toBe('₹1,499.50');
  });
});

describe('normalizeIndianPhone', () => {
  it('normalizes valid 10-digit, +91, 91, and 0-prefixed numbers', () => {
    expect(normalizeIndianPhone('9876543210')).toBe('9876543210');
    expect(normalizeIndianPhone('+91 98765-43210')).toBe('9876543210');
    expect(normalizeIndianPhone('09876543210')).toBe('9876543210');
    expect(normalizeIndianPhone('919876543210')).toBe('9876543210');
  });

  it('rejects invalid numbers', () => {
    expect(normalizeIndianPhone('1234567890')).toBeNull();
    expect(normalizeIndianPhone('98765')).toBeNull();
    expect(normalizeIndianPhone('abcdefghij')).toBeNull();
  });
});

describe('billing month & status helpers', () => {
  it('rolls billing month across year boundary', () => {
    expect(getNextBillingMonth('2026-12')).toBe('2027-01');
    expect(getNextBillingMonth('2026-03')).toBe('2026-04');
    expect(formatBillingMonthLabel('2026-12')).toBe('Dec 2026');
  });

  it('classifies paid, overdue, and pending accurately', () => {
    expect(getMemberStatus({ lastPaidMonth: '2026-12', dueDay: 5 }, '2026-12', 18)).toBe('paid');
    expect(getMemberStatus({ lastPaidMonth: null, dueDay: 5 }, '2026-12', 18)).toBe('overdue');
    expect(getMemberStatus({ lastPaidMonth: '2026-11', dueDay: 20 }, '2026-12', 18)).toBe('pending');
  });

  it('computes accurate dashboard KPI stats', () => {
    const members: Member[] = [
      { id: '1', name: 'A', phone: '9876543210', unit: 'R1', feeAmount: 5000, dueDay: 5, lastPaidMonth: '2026-12', lastPaymentId: 'p1', createdAt: '' },
      { id: '2', name: 'B', phone: '9876543211', unit: 'R2', feeAmount: 3000, dueDay: 5, lastPaidMonth: null, lastPaymentId: null, createdAt: '' },
      { id: '3', name: 'C', phone: '9876543212', unit: 'R3', feeAmount: 2000, dueDay: 25, lastPaidMonth: null, lastPaymentId: null, createdAt: '' },
    ];
    const stats = computeDashboardStats(members, '2026-12', 18);
    expect(stats.totalExpected).toBe(10000);
    expect(stats.collectedAmount).toBe(5000);
    expect(stats.overdueAmount).toBe(3000);
    expect(stats.pendingAmount).toBe(2000);
    expect(stats.collectionRate).toBe(50);
  });

  it('formats sequential receipt numbers', () => {
    expect(generateReceiptNumber(0, 2026)).toBe('FP-2026-0001');
    expect(generateReceiptNumber(41, 2026)).toBe('FP-2026-0042');
  });
});

describe('CSV import & export', () => {
  it('parses valid CSV rows and captures invalid row errors', () => {
    const csv = [
      'Name,Phone,Room/Seat,Fee,DueDay',
      'Rohan Verma,+91 9876543210,"Room 101, Bed A",6500,5',
      'Bad Phone,12345,Room 102,4000,5',
      'Priya Singh,9911223344,Seat 09,1500,10',
    ].join('\n');

    const { members, errors } = parseMembersCsv(csv);
    expect(members).toHaveLength(2);
    expect(members[0].unit).toBe('Room 101, Bed A');
    expect(members[0].phone).toBe('9876543210');
    expect(members[1].feeAmount).toBe(1500);
    expect(errors).toHaveLength(1);
    expect(errors[0]).toContain('Bad Phone');
  });

  it('exports RFC-4180 escaped CSV', () => {
    const members: Member[] = [
      {
        id: '1',
        name: 'Aarav',
        phone: '9876543210',
        unit: 'Room 1, Wing A',
        feeAmount: 7000,
        dueDay: 5,
        lastPaidMonth: '2026-12',
        lastPaymentId: 'p1',
        createdAt: '',
      },
    ];
    const out = exportMembersCsv(members, '2026-12', 18);
    expect(out).toContain('"Room 1, Wing A"');
    expect(out).toContain('PAID');
  });
});
