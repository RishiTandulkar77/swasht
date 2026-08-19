// src/components/PdfDownloadButton.jsx
import React, { useState } from 'react';

const s = {
  btn: {
    display: 'block',
    width: '100%',
    padding: '0.9rem',
    background: 'linear-gradient(135deg, #0f766e, #14b8a6)',
    color: '#fff',
    border: 'none',
    borderRadius: '12px',
    fontSize: '1rem',
    fontWeight: 700,
    cursor: 'pointer',
    marginBottom: '1.5rem',
    letterSpacing: '0.04em',
    transition: 'opacity 0.2s',
    boxShadow: '0 4px 20px rgba(20,184,166,0.25)',
  },
};

export default function PdfDownloadButton({ data }) {
  const [loading, setLoading] = useState(false);

  const handleDownload = async () => {
    setLoading(true);
    try {
      const resp = await fetch('/api/report', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (!resp.ok) throw new Error('Failed');
      const blob = await resp.blob();
      const url  = URL.createObjectURL(blob);
      const a    = document.createElement('a');
      a.href     = url;
      a.download = `SWAST_${data.name || 'Report'}_Health_Schemes.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } catch {
      alert('Could not generate PDF. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <button
      style={{ ...s.btn, opacity: loading ? 0.65 : 1 }}
      onClick={handleDownload}
      disabled={loading}
    >
      {loading ? '⏳  Generating SWAST Report…' : '📄  Download Health Scheme PDF Report'}
    </button>
  );
}
