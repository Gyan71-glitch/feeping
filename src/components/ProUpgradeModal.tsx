'use client';

import { useState } from 'react';
import { CheckCircle2, KeyRound, MessageCircle, Sparkles, X } from 'lucide-react';
import { verifyProKey } from '@/lib/license';
import { buildUpiUri, isValidUpiId } from '@/lib/upi';
import { buildWhatsAppUrl } from '@/lib/whatsapp';
import { normalizeIndianPhone } from '@/lib/billing';
import { UpiQrCanvas } from './UpiQrCanvas';

interface ProUpgradeModalProps {
  open: boolean;
  onClose: () => void;
  onUnlockSuccess: (key: string) => void;
}

const FOUNDER_UPI = process.env.NEXT_PUBLIC_FOUNDER_UPI_ID || '';
const FOUNDER_NAME = process.env.NEXT_PUBLIC_FOUNDER_NAME || 'FeePing Pro';
const FOUNDER_WA = process.env.NEXT_PUBLIC_FOUNDER_WHATSAPP || '';

export function ProUpgradeModal({ open, onClose, onUnlockSuccess }: ProUpgradeModalProps) {
  const [keyInput, setKeyInput] = useState('');
  const [error, setError] = useState('');

  if (!open) return null;

  const hasFounderUpi = isValidUpiId(FOUNDER_UPI);
  const cleanWa = FOUNDER_WA ? normalizeIndianPhone(FOUNDER_WA) : null;

  const proUpiUri = hasFounderUpi
    ? buildUpiUri({
        upiId: FOUNDER_UPI,
        payeeName: FOUNDER_NAME,
        amount: 499,
        note: 'FeePing Pro Lifetime Unlock',
      })
    : '';

  const screenshotWaUrl = cleanWa
    ? buildWhatsAppUrl(
        cleanWa,
        'Namaste! Maine FeePing Pro (₹499 Lifetime) ka payment kar diya hai. Please mera FP-PRO activation key bhej dijiye.'
      )
    : null;

  function handleActivate(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = keyInput.trim().toUpperCase();
    if (!verifyProKey(trimmed)) {
      setError('Invalid activation code. Expected format like FP-PRO-XXXX-YYYY.');
      return;
    }
    setError('');
    onUnlockSuccess(trimmed);
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-900/50 p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Upgrade to FeePing Pro"
    >
      <div className="my-auto w-full max-w-xl rounded-2xl border border-slate-200 bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
          <div className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-upi" />
            <h3 className="text-lg font-bold text-ink">FeePing Pro — ₹499 One-Time</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-ink-muted hover:bg-slate-100"
            aria-label="Close upgrade modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-5 p-5">
          <div className="rounded-xl bg-emerald-50/70 p-4">
            <p className="text-sm font-bold text-ink">Pay once, own it forever (no monthly fee)</p>
            <ul className="mt-2 grid gap-1.5 text-xs text-ink-muted sm:grid-cols-2">
              <li className="flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-upi" />
                Unlimited tenants, students &amp; members
              </li>
              <li className="flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-upi" />
                Bulk Excel / CSV import &amp; export
              </li>
              <li className="flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-upi" />
                Custom receipt notes &amp; full backup
              </li>
              <li className="flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-upi" />
                Priority WhatsApp setup help
              </li>
            </ul>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div className="rounded-xl border border-slate-200 p-4 text-center">
              <p className="text-xs font-bold uppercase tracking-wide text-ink-subtle">
                Step 1: Pay ₹499 via UPI
              </p>
              {hasFounderUpi ? (
                <div className="mt-3 flex flex-col items-center">
                  <UpiQrCanvas
                    upiUri={proUpiUri}
                    businessName={FOUNDER_NAME}
                    upiId={FOUNDER_UPI}
                    amount={499}
                    subtitle="FeePing Pro Lifetime"
                    size={150}
                  />
                  <a
                    href={proUpiUri}
                    className="mt-3 inline-flex w-full items-center justify-center rounded-lg bg-upi px-3 py-2 text-xs font-semibold text-white hover:bg-upi-hover"
                  >
                    Pay ₹499 in UPI App
                  </a>
                </div>
              ) : (
                <div className="mt-3 rounded-lg bg-amber-50 p-3 text-left text-xs leading-relaxed text-amber-900">
                  <strong>Founder checkout UPI not configured yet.</strong>
                  <p className="mt-1">
                    Set <code className="font-mono">NEXT_PUBLIC_FOUNDER_UPI_ID</code> and{' '}
                    <code className="font-mono">NEXT_PUBLIC_FOUNDER_WHATSAPP</code> in Vercel Environment Variables to display your live ₹499 QR here.
                  </p>
                </div>
              )}

              {screenshotWaUrl && (
                <a
                  href={screenshotWaUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-2.5 inline-flex w-full items-center justify-center gap-1.5 rounded-lg border border-green-600 bg-green-50 px-3 py-2 text-xs font-semibold text-green-700 hover:bg-green-100"
                >
                  <MessageCircle className="h-3.5 w-3.5" />
                  Send Screenshot on WhatsApp
                </a>
              )}
            </div>

            <form onSubmit={handleActivate} className="flex flex-col justify-between rounded-xl border border-slate-200 p-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-wide text-ink-subtle">
                  Step 2: Enter Activation Key
                </p>
                <label htmlFor="pro-key-input" className="mt-3 block text-xs font-semibold text-ink-muted">
                  Activation Code (from WhatsApp)
                </label>
                <div className="relative mt-1.5">
                  <KeyRound className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-ink-subtle" />
                  <input
                    id="pro-key-input"
                    type="text"
                    placeholder="FP-PRO-XXXX-YYYY"
                    value={keyInput}
                    onChange={(e) => {
                      setKeyInput(e.target.value);
                      if (error) setError('');
                    }}
                    className="w-full rounded-lg border border-slate-200 py-2 pl-9 pr-3 font-mono text-sm uppercase text-ink focus:border-upi focus:outline-none"
                  />
                </div>
                {error && <p className="mt-1.5 text-xs text-rose-600">{error}</p>}
              </div>

              <button
                type="submit"
                className="mt-4 w-full rounded-lg bg-ink px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-800"
              >
                Unlock Pro Forever
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
