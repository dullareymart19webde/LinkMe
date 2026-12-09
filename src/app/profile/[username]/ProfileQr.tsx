'use client';

import { useState } from 'react';
import { FiCheck, FiCopy, FiDownload } from 'react-icons/fi';
import { QRCodeSVG } from 'qrcode.react';

/**
 * The QR plate. The URL is resolved on the client so the server never
 * renders a host it cannot know, and the code is always complete.
 */
export function ProfileQr({ username, displayName }: { username: string; displayName: string }) {
  // Seeded on the first client render; the server render emits the
  // placeholder and hydration swaps in the real code.
  const [url, setUrl] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  if (url === null && typeof window !== 'undefined') {
    setUrl(`${window.location.origin}/${username}`);
  }

  function downloadQr() {
    const svg = document.querySelector('#profile-qr');
    if (!(svg instanceof SVGSVGElement)) return;
    const serialized = new XMLSerializer().serializeToString(svg);
    // encodeURIComponent keeps btoa() from throwing on non-Latin1 glyphs.
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = 1024;
      canvas.height = 1024;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      const link = document.createElement('a');
      link.download = `${username}-linkme-qr.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();
    };
    img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(serialized)}`;
  }

  async function copyLink() {
    if (!url) return;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* clipboard blocked — the read-only input still allows a manual copy */
    }
  }

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="qr-plate w-48">
        {url ? (
          <QRCodeSVG id="profile-qr" value={url} size={184} bgColor="#ffffff" fgColor="#18181B" level="M" />
        ) : (
          <span className="grid h-[184px] w-[184px] place-items-center">
            <span className="spinner" aria-hidden="true" />
          </span>
        )}
      </div>

      <p className="text-center text-sm font-medium">Scan to open {displayName}&apos;s links</p>

      <div className="flex w-full gap-2">
        <input
          className="input input-mono"
          readOnly
          value={url ?? ''}
          onClick={copyLink}
          aria-label="Profile link"
          placeholder="Loading…"
        />
        <button type="button" className="btn btn-ghost" onClick={() => void copyLink()} aria-label="Copy profile link">
          {copied ? <FiCheck className="text-[hsl(var(--ok))]" /> : <FiCopy />}
        </button>
      </div>

      <button type="button" className="btn btn-ghost w-full" onClick={downloadQr}>
        <FiDownload /> Download QR code
      </button>
    </div>
  );
}