import { Suspense } from 'react';
import { PaySlipClient } from '@/components/PaySlipClient';

export default function PayPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-canvas text-sm text-ink-muted">
          Loading payment slip...
        </div>
      }
    >
      <PaySlipClient />
    </Suspense>
  );
}
