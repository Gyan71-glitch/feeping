'use client';

import { useState } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { AlertCircle, Check, Copy, Lock, MessageCircle, Smartphone } from 'lucide-react';
import { buildUpiUri, parsePaySlipParams } from '@/lib/upi';
import { formatINR } from '@/lib/billing';
import { buildWhatsAppUrl } from '@/lib/whatsapp';
import { UpiQrCanvas } from './UpiQrCanvas';
import { FeePingMark } from './Navbar';

export function PaySlipClient() {
  const searchParams = useSearchParams();
  const { data, error } = parsePaySlipParams(searchParams);
  const [copiedId, setCopiedId] = useState(false);

  if (error || !data) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-canvas px-4 py-12">
        <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-sm">
          <AlertCircle className="mx-auto h-10 w-10 text-amber-600" />
          <h1 className="mt-3 text-lg font-bold text-ink">Payment Slip Unavailable</h1>
          <p className="mt-2 text-sm text-ink-muted">{error}</p>
          <div className="mt-5 flex justify-center gap-2">
            <Link
              href="/app"
              className="rounded-lg bg-upi px-4 py-2 text-sm font-semibold text-white hover:bg-upi-hover"
            >
              Create Your Own Slip
            </Link>
            <Link
              href="/"
              className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-semibold text-ink hover:bg-slate-50"
            >
              Home
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const noteText =
    data.note || [data.mn, data.u, data.mo].filter(Boolean).join(' • ') || 'Monthly Fee';
  const upiUri = buildUpiUri({
    upiId: data.pa,
    payeeName: data.pn,
    amount: data.am,
    note: noteText,
  });

  const waUrl = data.ph
    ? buildWhatsAppUrl(
        data.ph,
        `Namaste ${data.pn}, maine ${data.mn ? `${data.mn} (${data.u || ''}) ` : ''}ka ${
          data.mo || 'monthly'
        } fee ${formatINR(data.am)} UPI se pay kar diya hai. Screenshot share kar raha hu.`
      )
    : null;

  async function handleCopyVpa() {
    if (!data) return;
    try {
      await navigator.clipboard.writeText(data.pa);
      setCopiedId(true);
      setTimeout(() => setCopiedId(false), 2000);
    } catch {
      // Ignore
    }
  }

  return (
    <div className="min-h-screen bg-canvas px-4 py-8 sm:py-12">
      <div className="mx-auto w-full max-w-md overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-lg shadow-slate-200/50">
        <div className="bg-upi px-6 py-5 text-white">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-100">
              <Lock className="h-3.5 w-3.5" />
              Amount-Locked UPI Payment Slip
            </span>
            <FeePingMark className="h-6 w-6" />
          </div>
          <h1 className="mt-2 text-xl font-extrabold tracking-tight">{data.pn}</h1>
          {(data.mn || data.u || data.mo) && (
            <p className="mt-1 text-xs text-emerald-100">
              {[data.mn, data.u, data.mo].filter(Boolean).join(' • ')}
            </p>
          )}
        </div>

        <div className="p-6 text-center">
          <p className="text-xs font-semibold uppercase tracking-wide text-ink-subtle">
            Payable Amount (Exact)
          </p>
          <p
            data-testid="payslip-amount"
            className="mt-1 font-mono text-4xl font-extrabold tabular-nums text-ink"
          >
            {formatINR(data.am)}
          </p>

          <div className="mt-5">
            <UpiQrCanvas
              upiUri={upiUri}
              businessName={data.pn}
              upiId={data.pa}
              amount={data.am}
              subtitle={[data.mn, data.u, data.mo].filter(Boolean).join(' • ')}
              size={208}
            />
          </div>

          <div className="mt-5 flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-left">
            <div className="min-w-0">
              <p className="text-[11px] font-semibold text-ink-subtle">Merchant UPI ID</p>
              <p className="truncate font-mono text-xs font-semibold text-ink">{data.pa}</p>
            </div>
            <button
              type="button"
              onClick={handleCopyVpa}
              className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-ink hover:bg-slate-50"
            >
              {copiedId ? <Check className="h-3.5 w-3.5 text-upi" /> : <Copy className="h-3.5 w-3.5" />}
              {copiedId ? 'Copied' : 'Copy'}
            </button>
          </div>

          <div className="mt-4 space-y-2.5">
            <a
              href={upiUri}
              data-testid="payslip-upi-button"
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-upi px-4 py-3 text-sm font-bold text-white shadow-sm hover:bg-upi-hover"
            >
              <Smartphone className="h-4 w-4" />
              Pay {formatINR(data.am)} via GPay / PhonePe / Paytm
            </a>

            {waUrl && (
              <a
                href={waUrl}
                target="_blank"
                rel="noopener noreferrer"
                data-testid="payslip-wa-button"
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-green-600 bg-green-50 px-4 py-2.5 text-sm font-semibold text-green-700 hover:bg-green-100"
              >
                <MessageCircle className="h-4 w-4" />
                Send Screenshot on WhatsApp
              </a>
            )}
          </div>

          <p className="mt-5 text-xs text-ink-subtle">
            Zero commission • Direct NPCI UPI transfer •{' '}
            <Link href="/" className="font-semibold text-upi hover:underline">
              Powered by FeePing
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
