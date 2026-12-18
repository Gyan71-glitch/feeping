'use client';

import { Printer, X } from 'lucide-react';
import { BusinessProfile, PaymentRecord } from '@/lib/types';
import { formatBillingMonthLabel, formatINR } from '@/lib/billing';

interface ReceiptModalProps {
  payment: PaymentRecord | null;
  profile: BusinessProfile;
  onClose: () => void;
}

export function ReceiptModal({ payment, profile, onClose }: ReceiptModalProps) {
  if (!payment) return null;

  const paidDate = new Date(payment.paidAt).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Fee Receipt"
    >
      <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white shadow-xl">
        <div className="no-print flex items-center justify-between border-b border-slate-100 px-5 py-3.5">
          <h3 className="text-base font-bold text-ink">Fee Payment Receipt</h3>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-ink-muted hover:bg-slate-100"
            aria-label="Close receipt"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="printable-receipt p-6">
          <div className="flex items-start justify-between gap-4 border-b border-dashed border-slate-300 pb-4">
            <div>
              <h4 className="text-xl font-bold text-ink">{profile.name}</h4>
              {profile.city && <p className="text-xs text-ink-muted">{profile.city}</p>}
              {profile.upiId && (
                <p className="mt-1 font-mono text-xs text-ink-subtle">UPI: {profile.upiId}</p>
              )}
            </div>
            <div className="text-right">
              <span className="inline-block rounded-md border-2 border-upi px-2.5 py-0.5 text-xs font-extrabold tracking-wider text-upi">
                PAID
              </span>
              <p className="mt-1.5 font-mono text-xs font-semibold text-ink">
                {payment.receiptNumber}
              </p>
              <p className="text-xs text-ink-subtle">{paidDate}</p>
            </div>
          </div>

          <dl className="mt-4 space-y-2.5 text-sm">
            <div className="flex justify-between gap-4">
              <dt className="text-ink-muted">Received From</dt>
              <dd className="font-semibold text-ink">{payment.memberName}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-ink-muted">Room / Seat / Batch</dt>
              <dd className="font-medium text-ink">{payment.unit}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-ink-muted">Billing Period</dt>
              <dd className="font-medium text-ink">{formatBillingMonthLabel(payment.month)}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-ink-muted">Payment Mode</dt>
              <dd className="font-medium text-ink">{payment.mode}</dd>
            </div>
            {payment.utrRef && (
              <div className="flex justify-between gap-4">
                <dt className="text-ink-muted">UTR / Reference</dt>
                <dd className="font-mono text-xs font-medium text-ink">{payment.utrRef}</dd>
              </div>
            )}
          </dl>

          <div className="mt-5 flex items-center justify-between rounded-xl bg-emerald-50 px-4 py-3">
            <span className="text-sm font-semibold text-upi-hover">Amount Paid</span>
            <span className="font-mono text-2xl font-extrabold tabular-nums text-upi">
              {formatINR(payment.amount)}
            </span>
          </div>

          <p className="mt-4 border-t border-slate-100 pt-3 text-center text-xs text-ink-subtle">
            {profile.receiptNote || 'Thank you for your timely payment.'}
          </p>
        </div>

        <div className="no-print flex items-center justify-end gap-2 border-t border-slate-100 px-5 py-3.5">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-semibold text-ink-muted hover:bg-slate-50"
          >
            Close
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 rounded-lg bg-upi px-4 py-2 text-sm font-semibold text-white hover:bg-upi-hover"
          >
            <Printer className="h-4 w-4" />
            Print / Save PDF
          </button>
        </div>
      </div>
    </div>
  );
}
