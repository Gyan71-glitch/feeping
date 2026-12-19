import Link from 'next/link';
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  Dumbbell,
  FileText,
  GraduationCap,
  IndianRupee,
  Library,
  MessageCircle,
  QrCode,
  ShieldCheck,
  Utensils,
} from 'lucide-react';
import { Navbar } from '@/components/Navbar';
import { HeroInteractiveWidget } from '@/components/HeroInteractiveWidget';

export default function HomePage() {
  const verticalCards = [
    {
      href: '/for/pg-hostel',
      icon: Building2,
      title: 'PGs & Hostels',
      desc: 'Track room/bed rent, stop short-payments, and send 5th-of-month WhatsApp reminders in 1 tap.',
    },
    {
      href: '/for/reading-library',
      icon: Library,
      title: 'Reading Libraries',
      desc: 'Manage Morning/Evening/Full-Day seat renewals cleanly without bulky desktop software.',
    },
    {
      href: '/for/gym-fitness',
      icon: Dumbbell,
      title: 'Gyms & Fitness Studios',
      desc: 'Catch overdue memberships daily and issue branded PDF receipts members trust.',
    },
    {
      href: '/for/coaching-tuition',
      icon: GraduationCap,
      title: 'Coaching & Tuition',
      desc: 'Send polite Hindi/English fee reminders to parents without awkward reminder calls.',
    },
    {
      href: '/app?type=tiffin',
      icon: Utensils,
      title: 'Tiffin & Mess Services',
      desc: 'Collect monthly meal-plan bills directly to your bank UPI with ₹0 platform cut.',
    },
  ];

  return (
    <div className="min-h-screen bg-canvas">
      <Navbar />

      <main>
        {/* HERO SECTION */}
        <section className="mx-auto max-w-6xl px-4 pb-14 pt-10 sm:px-6 lg:pt-14">
          <div className="grid items-start gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.08fr)]">
            <div className="min-w-0">
              <div className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-upi">
                <IndianRupee className="h-3.5 w-3.5" />
                Built for Indian PGs, Libraries, Gyms &amp; Tuitions
              </div>

              <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-ink sm:text-5xl sm:leading-[1.12]">
                Collect monthly fees on WhatsApp &amp; UPI — with 0% commission.
              </h1>

              <p className="mt-4 max-w-xl text-base leading-relaxed text-ink-muted sm:text-lg">
                Stop chasing screenshots in registers. FeePing generates{' '}
                <strong className="text-ink">amount-locked UPI QR slips</strong>, sends{' '}
                <strong className="text-ink">1-tap Hindi / Hinglish / English reminders</strong>,
                and creates printable PDF receipts in 10 seconds.
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                <Link
                  href="/app"
                  className="inline-flex items-center gap-2 rounded-xl bg-upi px-6 py-3.5 text-sm font-bold text-white shadow-sm transition-colors hover:bg-upi-hover"
                >
                  Open Free Ledger Now
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/growth-kit"
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-3.5 text-sm font-semibold text-ink hover:bg-slate-50"
                >
                  Founder Growth Kit
                </Link>
              </div>

              <div className="mt-7 grid grid-cols-3 gap-4 border-t border-slate-200 pt-6">
                <div>
                  <p className="font-mono text-lg font-extrabold text-ink sm:text-xl">0%</p>
                  <p className="text-xs text-ink-muted">Gateway commission</p>
                </div>
                <div>
                  <p className="font-mono text-lg font-extrabold text-ink sm:text-xl">30 sec</p>
                  <p className="text-xs text-ink-muted">To start, no KYC wait</p>
                </div>
                <div>
                  <p className="font-mono text-lg font-extrabold text-ink sm:text-xl">₹499</p>
                  <p className="text-xs text-ink-muted">One-time Pro lifetime</p>
                </div>
              </div>
            </div>

            <HeroInteractiveWidget />
          </div>
        </section>

        {/* WORKFLOW SECTION */}
        <section className="border-y border-slate-200 bg-white py-14">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="max-w-2xl">
              <h2 className="text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">
                How FeePing cuts monthly fee chasing from 4 hours to 5 minutes
              </h2>
              <p className="mt-2 text-sm text-ink-muted sm:text-base">
                No app download required for your students or tenants. Everything runs over standard NPCI UPI and WhatsApp.
              </p>
            </div>

            <div className="mt-8 grid gap-5 md:grid-cols-3">
              <div className="rounded-2xl border border-slate-200 bg-canvas p-5">
                <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-100 text-upi">
                  <QrCode className="h-5 w-5" />
                </div>
                <h3 className="mt-4 text-base font-bold text-ink">1. Amount-Locked UPI Slip</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-ink-muted">
                  Static shop QRs let people type the wrong amount. FeePing locks the exact room or seat fee inside the UPI QR and <code className="font-mono text-xs">/pay</code> link.
                </p>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-canvas p-5">
                <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-green-100 text-green-700">
                  <MessageCircle className="h-5 w-5" />
                </div>
                <h3 className="mt-4 text-base font-bold text-ink">2. 1-Tap Hindi &amp; English Ping</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-ink-muted">
                  Pick polite or overdue tone in Hinglish, Hindi, or English. WhatsApp opens with their name, due amount, and instant payment link pre-filled.
                </p>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-canvas p-5">
                <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-slate-200 text-ink">
                  <FileText className="h-5 w-5" />
                </div>
                <h3 className="mt-4 text-base font-bold text-ink">3. Instant PDF Fee Receipt</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-ink-muted">
                  Tap Mark Paid, save optional UTR reference, and generate a clean numbered receipt (<code className="font-mono text-xs">FP-2026-0001</code>) ready to print or share.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* VERTICALS SECTION */}
        <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <h2 className="text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">
                Built for local recurring-fee businesses across India
              </h2>
              <p className="mt-1.5 text-sm text-ink-muted">
                Choose your business category to load a tailored ledger with realistic defaults.
              </p>
            </div>
            <Link href="/app" className="text-sm font-semibold text-upi hover:underline">
              Launch Blank Ledger →
            </Link>
          </div>

          <div className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {verticalCards.map((card) => {
              const Icon = card.icon;
              return (
                <Link
                  key={card.title}
                  href={card.href}
                  className="group rounded-2xl border border-slate-200 bg-white p-5 transition-colors hover:border-upi"
                >
                  <div className="flex items-center justify-between">
                    <Icon className="h-6 w-6 text-upi" />
                    <ArrowRight className="h-4 w-4 text-ink-subtle transition-transform group-hover:translate-x-0.5 group-hover:text-upi" />
                  </div>
                  <h3 className="mt-3 text-base font-bold text-ink">{card.title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-ink-muted">{card.desc}</p>
                </Link>
              );
            })}
          </div>
        </section>

        {/* PRICING SECTION */}
        <section className="border-t border-slate-200 bg-white py-14">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="max-w-xl">
              <h2 className="text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">
                Simple Indian pricing. No monthly trap.
              </h2>
              <p className="mt-2 text-sm text-ink-muted">
                Start free with up to 10 members. Upgrade once for ₹499 — less than one student&apos;s monthly library fee.
              </p>
            </div>

            <div className="mt-8 grid gap-5 lg:grid-cols-3">
              <div className="rounded-2xl border border-slate-200 bg-canvas p-6">
                <p className="text-sm font-bold text-ink">Starter</p>
                <p className="mt-2 font-mono text-3xl font-extrabold text-ink">₹0</p>
                <p className="text-xs text-ink-muted">Free forever • No card needed</p>
                <ul className="mt-5 space-y-2.5 text-sm text-ink-muted">
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-upi" />
                    Up to 10 active members
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-upi" />
                    Amount-locked UPI QR &amp; /pay slips
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-upi" />
                    Hindi / Hinglish / English WhatsApp links
                  </li>
                </ul>
                <Link
                  href="/app"
                  className="mt-6 block w-full rounded-xl border border-slate-300 bg-white py-2.5 text-center text-sm font-bold text-ink hover:bg-slate-50"
                >
                  Start Free Now
                </Link>
              </div>

              <div className="rounded-2xl border-2 border-upi bg-white p-6 shadow-md">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-bold text-upi">Lifetime Pro</p>
                  <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-bold text-upi">
                    Most Popular
                  </span>
                </div>
                <p className="mt-2 font-mono text-3xl font-extrabold text-ink">
                  ₹499 <span className="font-sans text-xs font-medium text-ink-muted">one-time</span>
                </p>
                <p className="text-xs text-ink-muted">Pay once via UPI, use forever</p>
                <ul className="mt-5 space-y-2.5 text-sm text-ink-muted">
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-upi" />
                    Unlimited PG beds, library seats, gym members
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-upi" />
                    Bulk CSV / Excel import &amp; export
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-upi" />
                    Custom PDF receipt notes &amp; JSON backup
                  </li>
                </ul>
                <Link
                  href="/app"
                  className="mt-6 block w-full rounded-xl bg-upi py-2.5 text-center text-sm font-bold text-white hover:bg-upi-hover"
                >
                  Try &amp; Unlock Pro
                </Link>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-canvas p-6">
                <p className="text-sm font-bold text-ink">Done-For-You Setup</p>
                <p className="mt-2 font-mono text-3xl font-extrabold text-ink">₹1,499</p>
                <p className="text-xs text-ink-muted">We import your full register today</p>
                <ul className="mt-5 space-y-2.5 text-sm text-ink-muted">
                  <li className="flex items-center gap-2">
                    <ShieldCheck className="h-4 w-4 text-upi" />
                    Includes Lifetime Pro license
                  </li>
                  <li className="flex items-center gap-2">
                    <ShieldCheck className="h-4 w-4 text-upi" />
                    We digitize up to 300 members from Excel/photos
                  </li>
                  <li className="flex items-center gap-2">
                    <ShieldCheck className="h-4 w-4 text-upi" />
                    1-on-1 WhatsApp onboarding call
                  </li>
                </ul>
                <Link
                  href="/growth-kit"
                  className="mt-6 block w-full rounded-xl border border-slate-300 bg-white py-2.5 text-center text-sm font-bold text-ink hover:bg-slate-50"
                >
                  View Setup Offer
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
          <h2 className="text-2xl font-extrabold tracking-tight text-ink">Common Questions</h2>
          <div className="mt-6 grid gap-4 md:grid-cols-2">
            {[
              {
                q: 'Does FeePing take any cut from my student or tenant fees?',
                a: 'Never. Every rupee goes directly from their GPay/PhonePe/Paytm to your bank UPI ID via standard NPCI UPI.',
              },
              {
                q: 'Where is my tenant/student data stored?',
                a: '100% locally in your browser storage with 1-click JSON and CSV backups. No third-party server reads or sells your customer phone numbers.',
              },
              {
                q: 'Will my WhatsApp number get banned?',
                a: 'No. FeePing uses official click-to-chat wa.me links where you send reminders yourself one by one — never risky automated bulk spam tools.',
              },
              {
                q: 'Can I send a personalized demo to PG or Library owners?',
                a: 'Yes! Open /growth-kit to generate a custom /app?biz=... link with their center name preloaded in 10 seconds.',
              },
            ].map((item) => (
              <div key={item.q} className="rounded-xl border border-slate-200 bg-white p-5">
                <h3 className="text-sm font-bold text-ink">{item.q}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-ink-muted">{item.a}</p>
              </div>
            ))}
          </div>
        </section>
      </main>

      <footer className="border-t border-slate-200 bg-white py-8">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-4 px-4 text-xs text-ink-muted sm:flex-row sm:items-center sm:px-6">
          <p>© {new Date().getFullYear()} FeePing — Zero-Commission UPI Fee Collector for India.</p>
          <div className="flex flex-wrap gap-4">
            <Link href="/for/pg-hostel" className="hover:text-ink">PGs &amp; Hostels</Link>
            <Link href="/for/reading-library" className="hover:text-ink">Reading Libraries</Link>
            <Link href="/for/gym-fitness" className="hover:text-ink">Gyms</Link>
            <Link href="/for/coaching-tuition" className="hover:text-ink">Coaching</Link>
            <Link href="/growth-kit" className="font-semibold text-upi hover:underline">Growth Kit</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
