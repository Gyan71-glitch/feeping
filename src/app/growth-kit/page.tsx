'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  Check,
  Copy,
  ExternalLink,
  KeyRound,
  MapPin,
  MessageCircle,
  Rocket,
  Terminal,
} from 'lucide-react';
import { Navbar } from '@/components/Navbar';
import { BusinessVertical } from '@/lib/types';
import { VERTICALS } from '@/lib/verticals';
import { buildOutreachPitch, buildWhatsAppUrl } from '@/lib/whatsapp';
import { normalizeIndianPhone } from '@/lib/billing';
import { generateProKey } from '@/lib/license';
import { getClientAppBaseUrl } from '@/lib/upi';

export default function GrowthKitPage() {
  // 1. Personalized Demo & WhatsApp Pitch Generator
  const [prospectBiz, setProspectBiz] = useState('Apex Study Library');
  const [prospectVertical, setProspectVertical] = useState<BusinessVertical>('library');
  const [prospectPhone, setProspectPhone] = useState('9876543210');
  const [pitchLang, setPitchLang] = useState<'hinglish' | 'en'>('hinglish');
  const [copiedDemo, setCopiedDemo] = useState(false);
  const [copiedPitch, setCopiedPitch] = useState(false);

  // 2. Pro Key Generator
  const [customerSeed, setCustomerSeed] = useState('');
  const [generatedKey, setGeneratedKey] = useState(() => generateProKey('FOUNDER-SAMPLE-01'));
  const [copiedKey, setCopiedKey] = useState(false);
  const [origin, setOrigin] = useState(`https://feeping.app${process.env.NEXT_PUBLIC_BASE_PATH || ''}`);

  useEffect(() => {
    setOrigin(getClientAppBaseUrl());
  }, []);

  const demoUrl = useMemo(() => {
    const params = new URLSearchParams();
    if (prospectBiz.trim()) params.set('biz', prospectBiz.trim());
    params.set('type', prospectVertical);
    return `${origin}/app?${params.toString()}`;
  }, [origin, prospectBiz, prospectVertical]);

  const pitchText = useMemo(
    () =>
      buildOutreachPitch({
        ownerBizName: prospectBiz,
        vertical: prospectVertical,
        demoUrl,
        lang: pitchLang,
      }),
    [prospectBiz, prospectVertical, demoUrl, pitchLang]
  );

  const cleanProspectPhone = normalizeIndianPhone(prospectPhone);
  const waDirectUrl = cleanProspectPhone ? buildWhatsAppUrl(cleanProspectPhone, pitchText) : null;

  function handleGenerateKey(e: React.FormEvent) {
    e.preventDefault();
    const seed = customerSeed.trim() || `CUST-${Date.now()}`;
    setGeneratedKey(generateProKey(seed));
    setCopiedKey(false);
  }

  async function copyText(text: string, onDone: (v: boolean) => void) {
    try {
      await navigator.clipboard.writeText(text);
      onDone(true);
      setTimeout(() => onDone(false), 2000);
    } catch {
      // Ignore
    }
  }

  return (
    <div className="min-h-screen bg-canvas pb-16">
      <Navbar />

      <main className="mx-auto max-w-6xl px-4 pt-8 sm:px-6">
        <div className="max-w-2xl">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-upi">
            <Rocket className="h-3.5 w-3.5" />
            Founder Morning Launch Command Center
          </div>
          <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-ink">
            Close your first ₹499 – ₹1,499 Indian clients today
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-ink-muted">
            Use this page to generate personalized live demo links for local PG/Library/Gym owners on Google Maps, send ready WhatsApp pitches, and issue verified Pro activation keys after receiving UPI payment.
          </p>
        </div>

        <div className="mt-8 grid gap-6 lg:grid-cols-2">
          {/* TOOL 1: PERSONALIZED DEMO & PITCH GENERATOR */}
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
            <div className="flex items-center gap-2">
              <MessageCircle className="h-5 w-5 text-green-600" />
              <h2 className="text-lg font-bold text-ink">
                1. Personalized Demo Link &amp; WhatsApp Pitch
              </h2>
            </div>
            <p className="mt-1 text-xs text-ink-muted">
              Sending an owner a link with <strong>their own business name</strong> preloaded converts 5x better than generic messages.
            </p>

            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label htmlFor="gk-biz" className="block text-xs font-semibold text-ink-muted">
                  Prospect Business Name (from Google Maps)
                </label>
                <input
                  id="gk-biz"
                  type="text"
                  value={prospectBiz}
                  onChange={(e) => setProspectBiz(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-ink focus:border-upi focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="gk-vertical" className="block text-xs font-semibold text-ink-muted">
                  Business Type
                </label>
                <select
                  id="gk-vertical"
                  value={prospectVertical}
                  onChange={(e) => setProspectVertical(e.target.value as BusinessVertical)}
                  className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-ink focus:border-upi focus:outline-none"
                >
                  {Object.values(VERTICALS).map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.shortName}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="gk-phone" className="block text-xs font-semibold text-ink-muted">
                  Owner WhatsApp (10 digits)
                </label>
                <input
                  id="gk-phone"
                  type="tel"
                  value={prospectPhone}
                  onChange={(e) => setProspectPhone(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 font-mono text-sm text-ink focus:border-upi focus:outline-none"
                />
              </div>
            </div>

            <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-ink-subtle">Live Personalized URL</span>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => copyText(demoUrl, setCopiedDemo)}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-upi hover:underline"
                  >
                    {copiedDemo ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                    {copiedDemo ? 'Copied' : 'Copy URL'}
                  </button>
                  <a
                    href={demoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-semibold text-ink hover:underline"
                  >
                    Preview
                    <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
              </div>
              <p className="mt-1 break-all font-mono text-xs text-ink-muted">{demoUrl}</p>
            </div>

            <div className="mt-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-ink-muted">Ready Pitch Message</span>
                <div className="flex gap-1 rounded-lg bg-slate-100 p-0.5">
                  <button
                    type="button"
                    onClick={() => setPitchLang('hinglish')}
                    className={`rounded-md px-2.5 py-1 text-xs font-semibold ${
                      pitchLang === 'hinglish' ? 'bg-white text-ink shadow-sm' : 'text-ink-muted'
                    }`}
                  >
                    Hinglish
                  </button>
                  <button
                    type="button"
                    onClick={() => setPitchLang('en')}
                    className={`rounded-md px-2.5 py-1 text-xs font-semibold ${
                      pitchLang === 'en' ? 'bg-white text-ink shadow-sm' : 'text-ink-muted'
                    }`}
                  >
                    English
                  </button>
                </div>
              </div>
              <textarea
                readOnly
                rows={7}
                value={pitchText}
                className="mt-2 w-full rounded-xl border border-slate-200 bg-canvas p-3 text-xs leading-relaxed text-ink"
              />
            </div>

            <div className="mt-3 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => copyText(pitchText, setCopiedPitch)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3.5 py-2 text-xs font-semibold text-ink hover:bg-slate-50"
              >
                {copiedPitch ? <Check className="h-3.5 w-3.5 text-upi" /> : <Copy className="h-3.5 w-3.5" />}
                {copiedPitch ? 'Pitch Copied' : 'Copy Pitch'}
              </button>
              {waDirectUrl && (
                <a
                  href={waDirectUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-green-600 px-4 py-2 text-xs font-semibold text-white hover:bg-green-700"
                >
                  Send on WhatsApp
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              )}
            </div>
          </section>

          {/* TOOL 2: PRO KEY GENERATOR + VERCEL ENV CHECKLIST */}
          <div className="space-y-6">
            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
              <div className="flex items-center gap-2">
                <KeyRound className="h-5 w-5 text-upi" />
                <h2 className="text-lg font-bold text-ink">
                  2. Issue Pro Activation Key (₹499 Paid)
                </h2>
              </div>
              <p className="mt-1 text-xs text-ink-muted">
                When a customer pays ₹499 to your UPI and sends a screenshot, enter their phone or business name below to generate a verified <code className="font-mono">FP-PRO</code> key.
              </p>

              <form onSubmit={handleGenerateKey} className="mt-4 flex flex-col gap-2 sm:flex-row">
                <input
                  type="text"
                  value={customerSeed}
                  onChange={(e) => setCustomerSeed(e.target.value)}
                  placeholder="Buyer phone or center name (e.g. 9876543210)"
                  data-testid="pro-seed-input"
                  className="flex-1 rounded-lg border border-slate-200 px-3 py-2 text-sm text-ink focus:border-upi focus:outline-none"
                />
                <button
                  type="submit"
                  data-testid="generate-pro-key-btn"
                  className="rounded-lg bg-upi px-4 py-2 text-sm font-semibold text-white hover:bg-upi-hover"
                >
                  Generate Key
                </button>
              </form>

              <div className="mt-4 flex items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-upi-hover">
                    Generated Pro License Key
                  </p>
                  <p
                    data-testid="generated-pro-key"
                    className="mt-0.5 font-mono text-lg font-extrabold text-upi"
                  >
                    {generatedKey}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => copyText(generatedKey, setCopiedKey)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-300 bg-white px-3 py-1.5 text-xs font-semibold text-upi hover:bg-emerald-100/50"
                >
                  {copiedKey ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                  {copiedKey ? 'Copied' : 'Copy Key'}
                </button>
              </div>
            </section>

            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
              <div className="flex items-center gap-2">
                <Terminal className="h-5 w-5 text-ink" />
                <h2 className="text-lg font-bold text-ink">
                  3. 1-Minute Morning Setup (Receive ₹499 Directly)
                </h2>
              </div>
              <p className="mt-1 text-xs text-ink-muted">
                Add these 2 Environment Variables in your Vercel Project Settings and redeploy once:
              </p>
              <div className="mt-3 space-y-2 rounded-xl bg-slate-900 p-4 font-mono text-xs text-slate-100">
                <p>NEXT_PUBLIC_FOUNDER_UPI_ID=yourname@okicici</p>
                <p>NEXT_PUBLIC_FOUNDER_WHATSAPP=9876543210</p>
                <p>NEXT_PUBLIC_FOUNDER_NAME=FeePing Pro</p>
              </div>
            </section>
          </div>
        </div>

        {/* DAY-1 EXECUTION SCHEDULE */}
        <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center gap-2">
            <MapPin className="h-5 w-5 text-upi" />
            <h2 className="text-lg font-bold text-ink">
              Day-1 Zero-Budget Indian Sales Playbook (Start at 9:00 AM)
            </h2>
          </div>

          <div className="mt-5 grid gap-4 md:grid-cols-3">
            <div className="rounded-xl border border-slate-200 bg-canvas p-4">
              <p className="text-xs font-bold uppercase text-upi">9:00 AM – 11:30 AM</p>
              <h3 className="mt-1 text-sm font-bold text-ink">Google Maps WhatsApp Outreach</h3>
              <p className="mt-1.5 text-xs leading-relaxed text-ink-muted">
                Search Google Maps in Kota, Mukherjee Nagar (Delhi), Pune, Bengaluru, Hyderabad, Jaipur for:
              </p>
              <ul className="mt-2 list-disc space-y-1 pl-4 font-mono text-[11px] text-ink">
                <li>&quot;reading library near me&quot;</li>
                <li>&quot;boys PG hostel&quot;</li>
                <li>&quot;fitness gym&quot;</li>
              </ul>
              <p className="mt-2 text-xs text-ink-muted">
                Pick 25 places with phone numbers. Paste each name into Tool #1 above and send their custom demo on WhatsApp.
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-canvas p-4">
              <p className="text-xs font-bold uppercase text-upi">12:00 PM – 2:00 PM</p>
              <h3 className="mt-1 text-sm font-bold text-ink">Close ₹1,499 Done-For-You Setup</h3>
              <p className="mt-1.5 text-xs leading-relaxed text-ink-muted">
                If an owner replies &quot;time nahi hai data daalne ka&quot;, offer: <em>&quot;Sir aap apni register ki photo ya Excel bhej do, main 20 min mein sab upload karke Pro + UPI setup de dunga — sirf ₹1,499 one-time.&quot;</em>
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-canvas p-4">
              <p className="text-xs font-bold uppercase text-upi">4:00 PM – 6:00 PM</p>
              <h3 className="mt-1 text-sm font-bold text-ink">Organic Community Launch</h3>
              <p className="mt-1.5 text-xs leading-relaxed text-ink-muted">
                Post a concise demo story (no spam) on LinkedIn, X (`#buildinpublic` `#SaaSIndia`), and `r/IndianStartups` / `r/SideProject` showing how Indian PGs &amp; Libraries avoid 2% gateway fees using NPCI UPI deep links.
              </p>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
