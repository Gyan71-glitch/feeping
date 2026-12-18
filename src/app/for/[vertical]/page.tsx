import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowRight, CheckCircle2, IndianRupee } from 'lucide-react';
import { Navbar } from '@/components/Navbar';
import { getVerticalBySlug, SEO_VERTICAL_SLUGS } from '@/lib/verticals';
import { formatINR } from '@/lib/billing';

export function generateStaticParams() {
  return SEO_VERTICAL_SLUGS.map((vertical) => ({ vertical }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ vertical: string }>;
}): Promise<Metadata> {
  const { vertical } = await params;
  const cfg = getVerticalBySlug(vertical);
  if (!cfg) return { title: 'FeePing' };
  return {
    title: `${cfg.name} — UPI Fee Collector & WhatsApp Reminders | FeePing`,
    description: cfg.heroSubheadline,
  };
}

export default async function VerticalLandingPage({
  params,
}: {
  params: Promise<{ vertical: string }>;
}) {
  const { vertical } = await params;
  const cfg = getVerticalBySlug(vertical);
  if (!cfg) notFound();

  const demoHref = `/app?type=${cfg.id}&biz=${encodeURIComponent(cfg.defaultBizName)}`;

  return (
    <div className="min-h-screen bg-canvas">
      <Navbar />

      <main className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
        <div className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-upi">
          <IndianRupee className="h-3.5 w-3.5" />
          {cfg.name} Edition
        </div>

        <h1 className="mt-4 max-w-3xl text-3xl font-extrabold tracking-tight text-ink sm:text-5xl sm:leading-[1.12]">
          {cfg.heroHeadline}
        </h1>
        <p className="mt-4 max-w-2xl text-base leading-relaxed text-ink-muted sm:text-lg">
          {cfg.heroSubheadline}
        </p>

        <div className="mt-7 flex flex-wrap gap-3">
          <Link
            href={demoHref}
            className="inline-flex items-center gap-2 rounded-xl bg-upi px-6 py-3.5 text-sm font-bold text-white shadow-sm hover:bg-upi-hover"
          >
            Try Live {cfg.shortName} Ledger
            <ArrowRight className="h-4 w-4" />
          </Link>
          <Link
            href="/growth-kit"
            className="rounded-xl border border-slate-200 bg-white px-5 py-3.5 text-sm font-semibold text-ink hover:bg-slate-50"
          >
            Create Custom Demo Link
          </Link>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-2">
          <section className="rounded-2xl border border-slate-200 bg-white p-6">
            <h2 className="text-lg font-bold text-ink">Problems FeePing eliminates</h2>
            <ul className="mt-4 space-y-3">
              {cfg.painPoints.map((point) => (
                <li key={point} className="flex items-start gap-2.5 text-sm text-ink-muted">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-upi" />
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-6">
            <h2 className="text-lg font-bold text-ink">Sample {cfg.shortName} Members</h2>
            <p className="mt-1 text-xs text-ink-subtle">
              Typical monthly fee: {formatINR(cfg.typicalFee)} • Unit tracked: {cfg.unitLabel}
            </p>
            <div className="mt-4 space-y-2.5">
              {cfg.sampleMembers.map((m) => (
                <div
                  key={m.name}
                  className="flex items-center justify-between rounded-xl border border-slate-100 bg-canvas px-3.5 py-2.5 text-sm"
                >
                  <div>
                    <p className="font-semibold text-ink">{m.name}</p>
                    <p className="text-xs text-ink-subtle">{m.unit}</p>
                  </div>
                  <span className="font-mono font-bold text-upi">{formatINR(m.feeAmount)}</span>
                </div>
              ))}
            </div>
          </section>
        </div>

        {cfg.faqs.length > 0 && (
          <section className="mt-10 grid gap-4 md:grid-cols-2">
            {cfg.faqs.map((faq) => (
              <div key={faq.q} className="rounded-xl border border-slate-200 bg-white p-5">
                <h3 className="text-sm font-bold text-ink">{faq.q}</h3>
                <p className="mt-1.5 text-sm text-ink-muted">{faq.a}</p>
              </div>
            ))}
          </section>
        )}
      </main>
    </div>
  );
}
