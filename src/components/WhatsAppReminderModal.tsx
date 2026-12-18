'use client';

import { useEffect, useState } from 'react';
import { Check, Copy, ExternalLink, MessageCircle, X } from 'lucide-react';
import { BusinessProfile, Member, ReminderLang, ReminderTone } from '@/lib/types';
import { formatBillingMonthLabel, getMemberStatus } from '@/lib/billing';
import { buildPaySlipUrl, isValidUpiId } from '@/lib/upi';
import { buildReminderMessage, buildWhatsAppUrl } from '@/lib/whatsapp';

interface WhatsAppReminderModalProps {
  member: Member | null;
  profile: BusinessProfile;
  currentMonth: string;
  onClose: () => void;
}

export function WhatsAppReminderModal({
  member,
  profile,
  currentMonth,
  onClose,
}: WhatsAppReminderModalProps) {
  const [lang, setLang] = useState<ReminderLang>('hinglish');
  const [tone, setTone] = useState<ReminderTone>('polite');
  const [message, setMessage] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!member) return;
    const status = getMemberStatus(member, currentMonth, new Date().getDate());
    setTone(status === 'overdue' ? 'overdue' : 'polite');
  }, [member, currentMonth]);

  useEffect(() => {
    if (!member) return;
    const origin = typeof window !== 'undefined' ? window.location.origin : 'https://feeping.app';
    const monthLabel = formatBillingMonthLabel(currentMonth);
    const payUrl = isValidUpiId(profile.upiId)
      ? buildPaySlipUrl(origin, {
          pa: profile.upiId,
          pn: profile.name,
          am: member.feeAmount,
          mn: member.name,
          u: member.unit,
          mo: monthLabel,
          ph: profile.whatsappPhone,
        })
      : undefined;

    setMessage(
      buildReminderMessage({
        businessName: profile.name,
        memberName: member.name,
        unitLabel: member.unit,
        amount: member.feeAmount,
        monthLabel,
        dueDay: member.dueDay,
        payUrl,
        upiId: profile.upiId,
        lang,
        tone,
      })
    );
  }, [member, profile, currentMonth, lang, tone]);

  if (!member) return null;

  let waHref = '#';
  try {
    waHref = buildWhatsAppUrl(member.phone, message);
  } catch {
    waHref = '#';
  }

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(message);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignore clipboard failures
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Send WhatsApp Reminder"
    >
      <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-3.5">
          <div className="flex items-center gap-2">
            <MessageCircle className="h-5 w-5 text-green-600" />
            <h3 className="text-base font-bold text-ink">
              WhatsApp Reminder — {member.name}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-ink-muted hover:bg-slate-100"
            aria-label="Close reminder modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-4 p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-1">
              {(
                [
                  { id: 'hinglish', label: 'Hinglish' },
                  { id: 'en', label: 'English' },
                  { id: 'hi', label: 'हिन्दी' },
                ] as const
              ).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setLang(item.id)}
                  className={`rounded-md px-3 py-1 text-xs font-semibold transition-colors ${
                    lang === item.id
                      ? 'bg-white text-ink shadow-sm'
                      : 'text-ink-muted hover:text-ink'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-1">
              <button
                type="button"
                onClick={() => setTone('polite')}
                className={`rounded-md px-3 py-1 text-xs font-semibold ${
                  tone === 'polite' ? 'bg-white text-ink shadow-sm' : 'text-ink-muted'
                }`}
              >
                Polite
              </button>
              <button
                type="button"
                onClick={() => setTone('overdue')}
                className={`rounded-md px-3 py-1 text-xs font-semibold ${
                  tone === 'overdue' ? 'bg-white text-rose-700 shadow-sm' : 'text-ink-muted'
                }`}
              >
                Overdue
              </button>
            </div>
          </div>

          <div>
            <label htmlFor="wa-message-box" className="block text-xs font-semibold text-ink-muted">
              Message to +91 {member.phone} (editable)
            </label>
            <textarea
              id="wa-message-box"
              rows={6}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-slate-200 p-3 text-sm leading-relaxed text-ink focus:border-upi focus:outline-none"
            />
          </div>

          {!isValidUpiId(profile.upiId) && (
            <p className="rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-800">
              Tip: Add your valid UPI ID in <strong>Business Settings</strong> so every reminder automatically includes a direct 1-tap UPI payment link.
            </p>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-end gap-2 border-t border-slate-100 px-5 py-3.5">
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3.5 py-2 text-sm font-semibold text-ink hover:bg-slate-50"
          >
            {copied ? <Check className="h-4 w-4 text-upi" /> : <Copy className="h-4 w-4" />}
            {copied ? 'Copied' : 'Copy Text'}
          </button>
          <a
            href={waHref}
            target="_blank"
            rel="noopener noreferrer"
            data-testid="open-whatsapp-link"
            className="inline-flex items-center gap-2 rounded-lg bg-green-600 px-4 py-2 text-sm font-semibold text-white hover:bg-green-700"
          >
            Open in WhatsApp
            <ExternalLink className="h-4 w-4" />
          </a>
        </div>
      </div>
    </div>
  );
}
