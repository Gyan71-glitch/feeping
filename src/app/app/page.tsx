import { Suspense } from 'react';
import { FeePingApp } from '@/components/FeePingApp';

export default function AppPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-canvas text-sm text-ink-muted">
          Loading FeePing Ledger...
        </div>
      }
    >
      <FeePingApp />
    </Suspense>
  );
}
