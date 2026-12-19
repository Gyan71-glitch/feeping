'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { Lock, MessageCircle, ShieldCheck } from 'lucide-react';
import { buildPaySlipUrl, buildUpiUri, getClientAppBaseUrl, isValidUpiId } from '@/lib/upi';
import { formatBillingMonthLabel, formatINR, getCurrentBillingMonth } from '@/lib/billing';
import { buildReminderMessage } from '@/lib/whatsapp';
import { UpiQrCanvas } from './UpiQrCanvas';

export function HeroInteractiveWidget() {
  const [bizName, setBizName] = useState('Sankalp Study Library');
  const [memberName, setMemberName] = useState('Aman Yadav');
  const [unit, setUnit] = useState('Seat 12 (Full Day)');
  const [upiId, setUpiId] = useState('sankalp.lib@okicici');
  const [amountInput, setAmountInput] = useState('1500');
  const [origin, setOrigin] = useState(`https://feeping.app${process.env.NEXT_PUBLIC_BASE_PATH || ''}`);

  useEffect(() => {
    setOrigin(getClientAppBaseUrl());
  }, []);

  const monthLabel = useMemo(() => formatBillingMonthLabel(getCurrentBillingMonth()), []);
  const amount = Math.min(100000, Math.max(1, Number(amountInput) || 1500));
  const validUpi = isValidUpiId(upiId);

  const upiUri = useMemo(() => {
    const safeUpi = validUpi ? upiId : 'demo@okicici';
    return buildUpiUri({
      upiId: safeUpi,
      payeeName: bizName || 'FeePing Merchant',
      amount,
      note: `${unit} ${monthLabel}`.trim(),
    });
  }, [upiId, validUpi, bizName, amount, unit, monthLabel]);

  const previewMessage = useMemo(() => {
    const safeUpi = validUpi ? upiId : 'demo@okicici';
    const payUrl = buildPaySlipUrl(origin, {
      pa: safeUpi,
      pn: bizName || 'Sankalp Study Library',
      am: amount,
      mn: memberName || 'Student',
      u: unit || 'Seat 12',
      mo: monthLabel,
    });
    return buildReminderMessage({
      businessName: bizName || 'Sankalp Study Library',
      memberName: memberName || 'Student',
      unitLabel: unit || 'Seat 12',
      amount,
      monthLabel,
      dueDay: 5,
      payUrl,
      lang: 'hinglish',
      tone: 'polite',
    });
  }, [origin, bizName, memberName, unit, amount, monthLabel, upiId, validUpi]);

  return (
    <div className="min-w-0 max-w-full overflow-hidden rounded-2xl border border-slate-200 bg-white p-5 shadow-lg shadow-slate-200/50 sm:p-6">
      <div className="flex items-center justify-between border-b border-slate-100 pb-3">
        <div>
          <p className="text-sm font-bold text-ink">Try Live Amount-Locked UPI Generator</p>
          <p className="text-xs text-ink-subtle">Edit any field — QR &amp; WhatsApp slip update instantly</p>
        </div>
        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-upi">
          <Lock className="h-3 w-3" />
          Locked
        </span>
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <div>
          <label htmlFor="hero-biz" className="block text-xs font-semibold text-ink-muted">
            Your Business / PG / Library
          </label>
          <input
            id="hero-biz"
            type="text"
            value={bizName}
            onChange={(e) => setBizName(e.target.value)}
            className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-ink focus:border-upi focus:outline-none"
          />
        </div>
        <div>
          <label htmlFor="hero-upi" className="block text-xs font-semibold text-ink-muted">
            Your UPI ID
          </label>
          <input
            id="hero-upi"
            type="text"
            value={upiId}
            onChange={(e) => setUpiId(e.target.value)}
            className={`mt-1 w-full rounded-lg border px-3 py-2 font-mono text-sm focus:outline-none ${
              validUpi ? 'border-slate-200 focus:border-upi' : 'border-rose-400 focus:border-rose-500'
            }`}
          />
          {!validUpi && (
            <p className="mt-1 text-xs text-rose-600">Use format like name@okicici or mobile@ybl</p>
          )}
        </div>
        <div>
          <label htmlFor="hero-member" className="block text-xs font-semibold text-ink-muted">
            Student / Tenant Name
          </label>
          <input
            id="hero-member"
            type="text"
            value={memberName}
            onChange={(e) => setMemberName(e.target.value)}
            className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-ink focus:border-upi focus:outline-none"
          />
        </div>
        <div className="grid grid-cols-2 gap-2">
          <div>
            <label htmlFor="hero-unit" className="block text-xs font-semibold text-ink-muted">
              Room / Seat
            </label>
            <input
              id="hero-unit"
              type="text"
              value={unit}
              onChange={(e) => setUnit(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-ink focus:border-upi focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="hero-amount" className="block text-xs font-semibold text-ink-muted">
              Fee (₹)
            </label>
            <input
              id="hero-amount"
              type="number"
              min={1}
              max={100000}
              value={amountInput}
              onChange={(e) => setAmountInput(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 font-mono text-sm font-semibold text-ink focus:border-upi focus:outline-none"
            />
          </div>
        </div>
      </div>

      <div className="mt-5 grid items-center gap-5 rounded-xl border border-slate-200 bg-slate-50/70 p-4 sm:grid-cols-[196px_minmax(0,1fr)]">
        <div className="flex flex-col items-center">
          <div className="mb-2 text-center">
            <span className="font-mono text-lg font-bold tabular-nums text-upi" data-testid="hero-amount-display">
              {formatINR(amount)}
            </span>
          </div>
          <UpiQrCanvas
            upiUri={upiUri}
            businessName={bizName || 'FeePing Merchant'}
            upiId={validUpi ? upiId : 'demo@okicici'}
            amount={amount}
            subtitle={`${memberName} • ${unit}`}
            size={156}
          />
        </div>

        <div className="flex min-w-0 flex-col gap-3">
          <div className="min-w-0 overflow-hidden rounded-lg border border-emerald-200 bg-white p-3">
            <div className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-green-700">
              <MessageCircle className="h-3.5 w-3.5 shrink-0" />
              WhatsApp Reminder Preview (Hinglish)
            </div>
            <pre className="whitespace-pre-wrap font-sans text-xs leading-relaxed text-ink-muted [overflow-wrap:anywhere]">
              {previewMessage}
            </pre>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-ink-subtle">
            <span className="inline-flex items-center gap-1 font-medium text-upi">
              <ShieldCheck className="h-4 w-4" />
              Direct to your bank • ₹0 fee
            </span>
            <Link
              href={`/app?biz=${encodeURIComponent(bizName || 'My Center')}&upi=${encodeURIComponent(
                validUpi ? upiId : ''
              )}`}
              className="font-semibold text-upi underline-offset-4 hover:underline"
            >
              Load this into full ledger →
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
