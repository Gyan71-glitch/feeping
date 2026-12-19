'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  KeyRound,
  ListChecks,
  MapPin,
  Megaphone,
  MessageCircle,
  Rocket,
  Terminal,
  Trash2,
} from 'lucide-react';
import { Navbar } from '@/components/Navbar';
import { BusinessVertical } from '@/lib/types';
import { isBusinessVertical, VERTICALS } from '@/lib/verticals';
import { buildOutreachPitch, buildWhatsAppUrl } from '@/lib/whatsapp';
import { normalizeIndianPhone } from '@/lib/billing';
import { generateProKey } from '@/lib/license';
import { getClientAppBaseUrl } from '@/lib/upi';

interface OutreachLead {
  id: string;
  name: string;
  phone: string;
  city: string;
  vertical: BusinessVertical;
  sent: boolean;
}

const OUTREACH_STORAGE_KEY = 'feeping_outreach_v1';

const INDIA_CITIES = [
  'Kota',
  'Delhi Mukherjee Nagar',
  'Delhi Laxmi Nagar',
  'Jaipur',
  'Indore',
  'Patna',
  'Prayagraj',
  'Lucknow',
  'Pune',
  'Bengaluru',
  'Hyderabad',
  'Noida',
  'Gurugram',
  'Chandigarh',
  'Ahmedabad',
] as const;

const MAPS_QUERY_LABEL: Record<BusinessVertical, string> = {
  library: 'reading library study hall',
  pg: 'boys girls PG hostel',
  gym: 'gym fitness center',
  tuition: 'coaching tuition classes',
  tiffin: 'tiffin mess service',
};

function parseOutreachCsv(raw: string): { leads: OutreachLead[]; skipped: number } {
  const lines = raw
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  const leads: OutreachLead[] = [];
  let skipped = 0;

  for (const line of lines) {
    const parts = line.split(',').map((p) => p.trim().replace(/^"|"$/g, ''));
    if (parts.length < 2) {
      skipped += 1;
      continue;
    }
    // Skip optional header row
    if (parts[0].toLowerCase() === 'name' || parts[0].toLowerCase().includes('business')) {
      continue;
    }
    const name = parts[0];
    const phone = normalizeIndianPhone(parts[1]);
    const city = parts[2] || 'India';
    const rawType = (parts[3] || 'library').toLowerCase();
    const vertical: BusinessVertical = isBusinessVertical(rawType) ? rawType : 'library';

    if (!name || !phone) {
      skipped += 1;
      continue;
    }

    leads.push({
      id: `${phone}-${name.toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 12)}`,
      name,
      phone,
      city,
      vertical,
      sent: false,
    });
  }

  return { leads, skipped };
}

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

  // 3. 15-City Google Maps Launcher
  const [mapsVertical, setMapsVertical] = useState<BusinessVertical>('library');

  // 4. Bulk Outreach Queue & Sent Tracker
  const [queueInput, setQueueInput] = useState('');
  const [queueMessage, setQueueMessage] = useState('');
  const [leads, setLeads] = useState<OutreachLead[]>([]);

  // 5. Community Launch Posts copy tracking
  const [copiedPostId, setCopiedPostId] = useState<string | null>(null);

  const [origin, setOrigin] = useState(`https://feeping.app${process.env.NEXT_PUBLIC_BASE_PATH || ''}`);

  useEffect(() => {
    setOrigin(getClientAppBaseUrl());
    try {
      const saved = window.localStorage.getItem(OUTREACH_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as OutreachLead[];
        if (Array.isArray(parsed)) setLeads(parsed);
      }
    } catch {
      // Ignore storage failures
    }
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem(OUTREACH_STORAGE_KEY, JSON.stringify(leads));
    } catch {
      // Ignore storage failures
    }
  }, [leads]);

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

  const sentCount = leads.filter((l) => l.sent).length;

  const communityPosts = useMemo(
    () => [
      {
        id: 'linkedin-x',
        label: 'LinkedIn / X (#buildinpublic #SaaSIndia)',
        body: `Indian PG, Library & Gym owners still waste 4+ hours every month chasing fee screenshots on WhatsApp — and hate paying 2% gateway commissions.\n\nSo I built FeePing: a 0% commission UPI fee ledger for India.\n• Amount-locked UPI QR & shareable /pay slips\n• 1-tap Hindi / Hinglish / English WhatsApp reminders (official wa.me links, zero ban risk)\n• Instant printable numbered PDF receipts\n• Free up to 10 members, ₹499 one-time Lifetime Pro\n\nLive demo (no signup): ${origin}/app/\nFeedback from Indian founders & local business owners welcome! #SaaSIndia #UPI #buildinpublic`,
      },
      {
        id: 'reddit',
        label: 'Reddit (r/IndianStartups / r/SideProject)',
        body: `Title: I built a zero-commission UPI fee collector & Hindi/Hinglish WhatsApp reminder ledger for Indian PGs, Reading Libraries, Gyms & Coaching centers\n\nMost local Indian recurring-fee businesses run on paper registers + static UPI QRs (people pay wrong amounts, screenshots get lost in WhatsApp chats). Heavy ERPs charge ₹10k–15k/yr and gateways eat ~2%.\n\nFeePing runs 100% in the browser with local backup:\n- Amount-locked NPCI UPI QR + shareable /pay slip link\n- 1-click English / Hinglish / Hindi WhatsApp reminders\n- Branded printable PDF receipts (with UTR tracking)\n- Free for 10 members, ₹499 one-time Pro\n\nTry it without signup: ${origin}/app/\nWould love brutal feedback on pricing and UX.`,
      },
      {
        id: 'fb-groups',
        label: 'Facebook PG / Library Owner Groups (Hinglish)',
        body: `Namaste PG, Hostel, Library aur Gym owners!\n\nHar mahine fees ke screenshot dhundhna aur sabko alag-alag message karna band karein.\nFeePing se aap 10 second mein:\n✅ Exact amount-locked UPI QR & /pay link bana sakte ho (0% commission, paisa seedha aapke bank mein)\n✅ 1-tap Hindi / Hinglish / English WhatsApp reminder bhej sakte ho\n✅ Instant PDF fee receipt de sakte ho\n\n10 members tak bilkul FREE hai. Bina login ke demo dekhein:\n${origin}/app/\n\nAgar aapko apni register/Excel import karwani hai toh comment ya DM karein!`,
      },
      {
        id: 'wa-status',
        label: 'WhatsApp Status / Broadcast (Hinglish)',
        body: `PG, Library, Gym ya Coaching chalate ho? 🚀\nRegister & WhatsApp screenshot tension khatam.\nAb exact amount-locked UPI QR + 1-click Hindi/English fee reminder + PDF receipt — 0% commission ke saath!\nFree try karo: ${origin}/app/\nLifetime Pro sirf ₹499 one-time. Setup help chahiye toh reply "DEMO".`,
      },
    ],
    [origin]
  );

  function handleGenerateKey(e: React.FormEvent) {
    e.preventDefault();
    const seed = customerSeed.trim() || `CUST-${Date.now()}`;
    setGeneratedKey(generateProKey(seed));
    setCopiedKey(false);
  }

  function handleLoadQueue() {
    const { leads: parsed, skipped } = parseOutreachCsv(queueInput);
    if (parsed.length === 0) {
      setQueueMessage('No valid rows found. Format: Business Name, 10-digit Phone, City, library|pg|gym|tuition');
      return;
    }

    setLeads((prev) => {
      const existingPhones = new Set(prev.map((l) => l.phone));
      const fresh = parsed.filter((l) => !existingPhones.has(l.phone));
      const dupes = parsed.length - fresh.length;
      setQueueMessage(
        `Loaded ${fresh.length} new leads${dupes ? ` (${dupes} duplicate skipped)` : ''}${
          skipped ? ` (${skipped} invalid skipped)` : ''
        }.`
      );
      return [...fresh, ...prev];
    });
    setQueueInput('');
  }

  function handleToggleSent(id: string) {
    setLeads((prev) => prev.map((l) => (l.id === id ? { ...l, sent: !l.sent } : l)));
  }

  function handleRemoveLead(id: string) {
    setLeads((prev) => prev.filter((l) => l.id !== id));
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
            Pan-India Outreach Command Center
          </div>
          <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-ink">
            Close ₹499 – ₹1,499 clients across all of India
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-ink-muted">
            Harvest leads across 15 Indian student &amp; IT hubs, load your bulk WhatsApp outreach queue with personalized live demo links, copy community launch posts, and issue verified Pro keys after UPI payment.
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

              <div className="mt-4 flex items-center justify-between gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3">
                <div className="min-w-0">
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-upi-hover">
                    Generated Pro License Key
                  </p>
                  <p
                    data-testid="generated-pro-key"
                    className="mt-0.5 break-all font-mono text-base font-extrabold text-upi sm:text-lg"
                  >
                    {generatedKey}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => copyText(generatedKey, setCopiedKey)}
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-emerald-300 bg-white px-3 py-1.5 text-xs font-semibold text-upi hover:bg-emerald-100/50"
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
                  3. Live Checkout Environment Vars
                </h2>
              </div>
              <p className="mt-1 text-xs text-ink-muted">
                Set these in GitHub Repo Variables or Vercel Environment Variables so ₹499 goes directly to your bank:
              </p>
              <div className="mt-3 space-y-1.5 overflow-x-auto rounded-xl bg-slate-900 p-4 font-mono text-xs text-slate-100">
                <p>NEXT_PUBLIC_FOUNDER_UPI_ID=yourname@okicici</p>
                <p>NEXT_PUBLIC_FOUNDER_WHATSAPP=9876543210</p>
                <p>NEXT_PUBLIC_FOUNDER_NAME=FeePing Pro</p>
              </div>
            </section>
          </div>
        </div>

        {/* TOOL 3: 15-CITY PAN-INDIA GOOGLE MAPS LEAD LAUNCHER */}
        <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <div className="flex items-center gap-2">
                <MapPin className="h-5 w-5 text-upi" />
                <h2 className="text-lg font-bold text-ink">
                  4. 15-City Pan-India Google Maps Lead Launcher
                </h2>
              </div>
              <p className="mt-1 text-xs text-ink-muted">
                Pick a category and tap any city to open live Google Maps results with real phone numbers.
              </p>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  { id: 'library', label: 'Reading Library' },
                  { id: 'pg', label: 'PG / Hostel' },
                  { id: 'gym', label: 'Gym' },
                  { id: 'tuition', label: 'Coaching' },
                ] as const
              ).map((v) => (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => setMapsVertical(v.id)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                    mapsVertical === v.id
                      ? 'bg-upi text-white'
                      : 'border border-slate-200 bg-canvas text-ink-muted hover:text-ink'
                  }`}
                >
                  {v.label}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-5">
            {INDIA_CITIES.map((city) => {
              const query = encodeURIComponent(`${MAPS_QUERY_LABEL[mapsVertical]} in ${city}`);
              const url = `https://www.google.com/maps/search/${query}`;
              return (
                <a
                  key={city}
                  href={url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-between gap-1.5 rounded-xl border border-slate-200 bg-canvas px-3 py-2 text-xs font-semibold text-ink transition-colors hover:border-upi hover:bg-emerald-50/50"
                >
                  <span className="truncate">{city}</span>
                  <ExternalLink className="h-3 w-3 shrink-0 text-ink-subtle" />
                </a>
              );
            })}
          </div>
        </section>

        {/* TOOL 4: BULK OUTREACH QUEUE & SENT TRACKER */}
        <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <div className="flex items-center gap-2">
                <ListChecks className="h-5 w-5 text-upi" />
                <h2 className="text-lg font-bold text-ink">
                  5. Bulk WhatsApp Outreach Queue &amp; Sent Tracker
                </h2>
              </div>
              <p className="mt-1 text-xs text-ink-muted">
                Paste leads as <code className="font-mono">Business Name, 10-digit Phone, City, library|pg|gym|tuition</code>. Progress auto-saves in your browser.
              </p>
            </div>
            {leads.length > 0 && (
              <div className="flex items-center gap-3">
                <span
                  data-testid="outreach-progress"
                  className="rounded-full bg-emerald-50 px-3 py-1 font-mono text-xs font-bold text-upi"
                >
                  {sentCount} / {leads.length} sent
                </span>
                <button
                  type="button"
                  onClick={() => setLeads([])}
                  className="text-xs font-semibold text-rose-600 hover:underline"
                >
                  Clear Queue
                </button>
              </div>
            )}
          </div>

          <textarea
            rows={4}
            value={queueInput}
            onChange={(e) => setQueueInput(e.target.value)}
            data-testid="outreach-csv-input"
            placeholder={'Kota Library, 9057414127, Kota, library\nShree Sai PG, 9876543210, Pune, pg'}
            className="mt-4 w-full rounded-xl border border-slate-200 p-3 font-mono text-xs text-ink focus:border-upi focus:outline-none"
          />

          <div className="mt-3 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={handleLoadQueue}
              data-testid="load-queue-btn"
              className="rounded-lg bg-upi px-4 py-2 text-xs font-semibold text-white hover:bg-upi-hover"
            >
              Load Outreach Queue
            </button>
            {queueMessage && <p className="text-xs font-medium text-ink-muted">{queueMessage}</p>}
          </div>

          {leads.length > 0 && (
            <div className="mt-5 space-y-2.5">
              {leads.map((lead) => {
                const leadDemoUrl = `${origin}/app?biz=${encodeURIComponent(lead.name)}&type=${lead.vertical}`;
                const leadPitch = buildOutreachPitch({
                  ownerBizName: lead.name,
                  vertical: lead.vertical,
                  demoUrl: leadDemoUrl,
                  lang: pitchLang,
                });
                const leadWa = buildWhatsAppUrl(lead.phone, leadPitch);

                return (
                  <div
                    key={lead.id}
                    data-testid={`outreach-lead-${lead.phone}`}
                    className={`flex flex-col gap-3 rounded-xl border p-3.5 sm:flex-row sm:items-center sm:justify-between ${
                      lead.sent
                        ? 'border-emerald-200 bg-emerald-50/40'
                        : 'border-slate-200 bg-canvas'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="truncate text-sm font-bold text-ink">{lead.name}</p>
                        <span className="rounded-md bg-white px-2 py-0.5 text-[11px] font-semibold text-ink-muted border border-slate-200">
                          {lead.city}
                        </span>
                        <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-semibold uppercase text-ink-subtle">
                          {lead.vertical}
                        </span>
                      </div>
                      <p className="mt-0.5 font-mono text-xs text-ink-subtle">+91 {lead.phone}</p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <a
                        href={leadDemoUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-ink hover:bg-slate-50"
                      >
                        Preview Demo
                      </a>
                      <a
                        href={leadWa}
                        target="_blank"
                        rel="noopener noreferrer"
                        data-testid={`outreach-wa-${lead.phone}`}
                        className="inline-flex items-center gap-1 rounded-lg bg-green-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-green-700"
                      >
                        Send WhatsApp
                        <ExternalLink className="h-3 w-3" />
                      </a>
                      <button
                        type="button"
                        onClick={() => handleToggleSent(lead.id)}
                        data-testid={`outreach-toggle-${lead.phone}`}
                        className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-semibold ${
                          lead.sent
                            ? 'border-upi bg-upi text-white'
                            : 'border-slate-200 bg-white text-ink hover:bg-slate-50'
                        }`}
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        {lead.sent ? 'Sent' : 'Mark Sent'}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleRemoveLead(lead.id)}
                        aria-label={`Remove ${lead.name}`}
                        className="rounded-lg border border-slate-200 bg-white p-1.5 text-rose-600 hover:bg-rose-50"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* TOOL 5: PAN-INDIA COMMUNITY LAUNCH POSTS */}
        <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <div className="flex items-center gap-2">
            <Megaphone className="h-5 w-5 text-upi" />
            <h2 className="text-lg font-bold text-ink">
              6. Pan-India Community Launch Posts (1-Click Copy)
            </h2>
          </div>
          <p className="mt-1 text-xs text-ink-muted">
            Paste these into organic Indian founder and local-business groups to drive inbound leads across all cities at zero ad spend.
          </p>

          <div className="mt-5 grid gap-4 md:grid-cols-2">
            {communityPosts.map((post) => {
              const isCopied = copiedPostId === post.id;
              return (
                <div
                  key={post.id}
                  className="flex flex-col rounded-xl border border-slate-200 bg-canvas p-4"
                >
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-xs font-bold text-ink">{post.label}</h3>
                    <button
                      type="button"
                      onClick={() => {
                        navigator.clipboard
                          ?.writeText(post.body)
                          .then(() => {
                            setCopiedPostId(post.id);
                            setTimeout(() => setCopiedPostId((c) => (c === post.id ? null : c)), 2000);
                          })
                          .catch(() => {});
                      }}
                      className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-upi hover:bg-emerald-50"
                    >
                      {isCopied ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                      {isCopied ? 'Copied' : 'Copy Post'}
                    </button>
                  </div>
                  <pre className="mt-3 whitespace-pre-wrap break-words font-sans text-xs leading-relaxed text-ink-muted">
                    {post.body}
                  </pre>
                </div>
              );
            })}
          </div>
        </section>
      </main>
    </div>
  );
}
