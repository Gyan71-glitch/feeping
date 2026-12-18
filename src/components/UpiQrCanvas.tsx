'use client';

import { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { Check, Copy, Download } from 'lucide-react';
import { formatINR } from '@/lib/billing';

interface UpiQrCanvasProps {
  upiUri: string;
  businessName: string;
  upiId: string;
  amount: number;
  subtitle?: string;
  size?: number;
}

export function UpiQrCanvas({
  upiUri,
  businessName,
  upiId,
  amount,
  subtitle,
  size = 216,
}: UpiQrCanvasProps) {
  const [dataUrl, setDataUrl] = useState<string>('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let active = true;
    QRCode.toDataURL(upiUri, {
      width: size * 2,
      margin: 2,
      color: {
        dark: '#0F172A',
        light: '#FFFFFF',
      },
      errorCorrectionLevel: 'M',
    })
      .then((url) => {
        if (active) setDataUrl(url);
      })
      .catch(() => {
        if (active) setDataUrl('');
      });

    return () => {
      active = false;
    };
  }, [upiUri, size]);

  async function handleCopyUri() {
    try {
      await navigator.clipboard.writeText(upiUri);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignore clipboard failures in restricted environments
    }
  }

  function handleDownloadCard() {
    if (!dataUrl) return;
    const canvas = document.createElement('canvas');
    canvas.width = 640;
    canvas.height = 820;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = '#047857';
    ctx.fillRect(0, 0, canvas.width, 130);

    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 30px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(businessName.slice(0, 32), 320, 62);
    ctx.font = '500 20px sans-serif';
    ctx.fillStyle = '#D1FAE5';
    ctx.fillText(subtitle || 'Amount-Locked UPI Payment', 320, 98);

    ctx.fillStyle = '#0F172A';
    ctx.font = 'bold 46px sans-serif';
    ctx.fillText(formatINR(amount), 320, 200);

    const img = new Image();
    img.onload = () => {
      ctx.drawImage(img, 120, 230, 400, 400);
      ctx.fillStyle = '#475569';
      ctx.font = '500 22px monospace';
      ctx.fillText(`UPI: ${upiId}`, 320, 680);
      ctx.fillStyle = '#64748B';
      ctx.font = '500 18px sans-serif';
      ctx.fillText('Scan with GPay, PhonePe, Paytm, or BHIM', 320, 725);
      ctx.fillText('Powered by FeePing (0% Commission)', 320, 765);

      const link = document.createElement('a');
      link.download = `upi-qr-${Math.round(amount)}.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();
    };
    img.src = dataUrl;
  }

  return (
    <div className="flex flex-col items-center">
      <div className="rounded-xl border border-slate-200 bg-white p-3 shadow-sm">
        {dataUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={dataUrl}
            alt={`UPI QR Code for ${formatINR(amount)}`}
            width={size}
            height={size}
            className="block rounded-md"
          />
        ) : (
          <div
            style={{ width: size, height: size }}
            className="flex items-center justify-center rounded-md bg-slate-100 text-xs text-ink-subtle"
          >
            Generating QR...
          </div>
        )}
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
        <button
          type="button"
          onClick={handleDownloadCard}
          disabled={!dataUrl}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-ink hover:bg-slate-50 disabled:opacity-50"
        >
          <Download className="h-3.5 w-3.5" />
          Download QR Card
        </button>
        <button
          type="button"
          onClick={handleCopyUri}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-ink hover:bg-slate-50"
        >
          {copied ? (
            <>
              <Check className="h-3.5 w-3.5 text-upi" />
              Copied UPI URI
            </>
          ) : (
            <>
              <Copy className="h-3.5 w-3.5" />
              Copy UPI Link
            </>
          )}
        </button>
      </div>
    </div>
  );
}
