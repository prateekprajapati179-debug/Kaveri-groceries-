import { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { Copy, Download, QrCode } from 'lucide-react';
import type { Language } from '../../types/store';
import { TRANSLATIONS } from '../../i18n/translations';

interface QrCodeCardProps {
  url: string;
  storeName: string;
  language?: Language;
  size?: number;
  onDownload?: () => void;
  onCopy?: (url: string) => void;
  compact?: boolean;
}

export function QrCodeCard({
  url,
  storeName,
  language = 'en',
  size = 220,
  onDownload,
  onCopy,
  compact = false,
}: QrCodeCardProps) {
  const t = TRANSLATIONS[language].drawers;
  const [dataUrl, setDataUrl] = useState<string>('');
  const [error, setError] = useState<string>('');

  useEffect(() => {
    let active = true;
    setError('');
    QRCode.toDataURL(url, {
      width: size * 2,
      margin: 2,
      color: {
        dark: '#064E3B',
        light: '#FFFFFF',
      },
      errorCorrectionLevel: 'M',
    })
      .then((res) => {
        if (active) setDataUrl(res);
      })
      .catch(() => {
        if (active) setError('Could not generate QR code for this URL.');
      });
    return () => {
      active = false;
    };
  }, [url, size]);

  const handleDownload = () => {
    if (!dataUrl) return;
    const link = document.createElement('a');
    link.href = dataUrl;
    const slug = storeName.toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'store';
    link.download = `${slug}-catalogue-qr.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    onDownload?.();
  };

  return (
    <div className={`flex flex-col items-center text-center ${compact ? '' : 'rounded-xl border border-[#E4DCCB] bg-white p-6'}`}>
      <div
        className="flex items-center justify-center overflow-hidden rounded-lg border border-[#E4DCCB] bg-white p-3"
        style={{ width: size + 24, height: size + 24 }}
      >
        {error ? (
          <p className="px-3 text-xs text-[#991B1B]">{error}</p>
        ) : dataUrl ? (
          <img
            src={dataUrl}
            alt={`QR code for ${storeName} catalogue`}
            width={size}
            height={size}
            className="h-full w-full object-contain"
          />
        ) : (
          <QrCode className="h-10 w-10 text-[#064E3B]/40" />
        )}
      </div>

      <p className="mt-3 max-w-xs break-all font-mono text-[11px] text-[#52635B]">{url}</p>

      <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5">
        <button
          type="button"
          onClick={handleDownload}
          disabled={!dataUrl}
          className="inline-flex h-10 items-center gap-1.5 rounded-md bg-[#064E3B] px-4 text-xs font-semibold text-[#FBF8F1] transition-colors hover:bg-[#065F46] disabled:opacity-50"
        >
          <Download className="h-3.5 w-3.5 text-[#D1B26D]" />
          <span>{t.qrDownloadPng}</span>
        </button>
        <button
          type="button"
          onClick={() => onCopy?.(url)}
          className="inline-flex h-10 items-center gap-1.5 rounded-md border border-[#E4DCCB] bg-white px-4 text-xs font-semibold text-[#17261F] transition-colors hover:border-[#064E3B] hover:text-[#064E3B]"
        >
          <Copy className="h-3.5 w-3.5" />
          <span>{t.qrCopyLink}</span>
        </button>
      </div>

      {!compact && (
        <p className="mt-4 max-w-sm text-xs leading-relaxed text-[#52635B]">
          {t.qrPrintHint}
        </p>
      )}
    </div>
  );
}
