import React, { useEffect, useState } from 'react';
import { Copy, Download, QrCode, Smartphone, X } from 'lucide-react';

export default function QrShareModal({ open, onClose }) {
  const [info, setInfo] = useState(null);
  const [customUrl, setCustomUrl] = useState('');
  const [copied, setCopied] = useState(false);

  async function loadQr(overrideUrl = '') {
    try {
      const qs = overrideUrl ? `?url=${encodeURIComponent(overrideUrl)}` : '';
      const res = await fetch(`/api/network-info${qs}`);
      if (res.ok) {
        const data = await res.json();
        setInfo(data);
        if (!overrideUrl) {
          setCustomUrl(data.defaultUrl);
        }
      }
    } catch {
      // Ignore if backend is offline
    }
  }

  useEffect(() => {
    if (open) {
      loadQr();
    }
  }, [open]);

  if (!open) return null;

  function handleCopy() {
    if (!info?.qrTargetUrl) return;
    navigator.clipboard?.writeText(info.qrTargetUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Scan QR Code to Open Traffic Pulse"
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 60,
        background: 'rgba(4, 7, 12, 0.78)',
        backdropFilter: 'blur(8px)',
        display: 'grid',
        placeItems: 'center',
        padding: '20px',
      }}
    >
      <div className="card" style={{ width: '100%', maxWidth: '440px' }}>
        <div className="card-header">
          <div className="card-title">
            <QrCode size={18} color="#2dd4bf" />
            Scan to Open Full Web App
          </div>
          <button type="button" className="btn btn-sm" onClick={onClose} aria-label="Close QR Modal">
            <X size={14} />
          </button>
        </div>

        <div className="card-body" style={{ display: 'flex', flexDirection: 'column', gap: '14px', alignItems: 'center', textAlign: 'center' }}>
          <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', lineHeight: 1.45 }}>
            <Smartphone size={14} style={{ verticalAlign: 'middle', marginRight: 5, color: '#2dd4bf' }} />
            Scan with your phone camera (on the same Wi-Fi / hotspot) to open <strong>Traffic Pulse</strong> directly.
          </div>

          {info?.qrDataUrl ? (
            <div
              style={{
                background: '#ffffff',
                padding: '12px',
                borderRadius: '14px',
                border: '2px solid rgba(45, 212, 191, 0.5)',
                boxShadow: '0 10px 28px rgba(0, 0, 0, 0.35)',
              }}
            >
              <img
                src={info.qrDataUrl}
                alt="QR Code for Traffic Pulse Web Application"
                width={230}
                height={230}
                style={{ display: 'block' }}
              />
            </div>
          ) : (
            <div style={{ padding: '40px 20px', color: 'var(--text-muted)' }}>Generating QR Code...</div>
          )}

          <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: '7px', textAlign: 'left' }}>
            <label className="form-label" htmlFor="qr-url-input">
              Target URL (auto-detected Wi-Fi IP)
            </label>
            <div style={{ display: 'flex', gap: '6px' }}>
              <input
                id="qr-url-input"
                className="input"
                type="text"
                value={customUrl}
                onChange={(e) => setCustomUrl(e.target.value)}
              />
              <button
                type="button"
                className="btn btn-sm btn-primary"
                onClick={() => loadQr(customUrl)}
              >
                Update
              </button>
            </div>
          </div>

          <div style={{ width: '100%', display: 'flex', gap: '8px', justifyContent: 'center', flexWrap: 'wrap' }}>
            <button type="button" className="btn btn-sm" onClick={handleCopy}>
              <Copy size={13} /> {copied ? 'Copied URL!' : 'Copy URL'}
            </button>
            {info?.qrDataUrl && (
              <a
                href={info.qrDataUrl}
                download="Traffic-Pulse-QR.png"
                className="btn btn-sm btn-emerald"
                style={{ textDecoration: 'none' }}
              >
                <Download size={13} /> Download QR PNG
              </a>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
