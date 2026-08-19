// src/components/ResultsCard.jsx
import React, { useState } from 'react';

const T = { teal: '#14b8a6', border: 'rgba(255,255,255,0.08)', card: 'rgba(15,35,55,0.7)' };

const s = {
  wrapper: {
    background: T.card,
    backdropFilter: 'blur(20px)',
    border: `1px solid ${T.border}`,
    borderRadius: '20px',
    padding: '1.5rem',
    marginBottom: '1.5rem',
  },
  header: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingBottom: '0.85rem',
    borderBottom: `1px solid ${T.border}`,
    marginBottom: '1rem',
  },
  title: { fontSize: '1rem', fontWeight: 700, color: T.teal, display: 'flex', alignItems: 'center', gap: '0.4rem' },
  count: {
    fontSize: '0.75rem', fontWeight: 700,
    color: T.teal,
    background: 'rgba(20,184,166,0.12)',
    border: '1px solid rgba(20,184,166,0.25)',
    borderRadius: '20px',
    padding: '0.2rem 0.7rem',
  },
  empty: {
    color: '#475569', textAlign: 'center', padding: '2rem 0',
    fontSize: '0.9rem', lineHeight: 1.7,
  },
  item: {
    borderRadius: '12px',
    padding: '0.9rem 1.1rem',
    marginBottom: '0.6rem',
    background: 'rgba(255,255,255,0.04)',
    border: '1px solid rgba(255,255,255,0.07)',
    cursor: 'pointer',
    transition: 'background 0.15s, border 0.15s',
  },
  itemOpen: {
    background: 'rgba(20,184,166,0.07)',
    border: '1px solid rgba(20,184,166,0.2)',
  },
  topRow: { display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '0.5rem' },
  schemeName: { fontWeight: 600, fontSize: '0.92rem', color: '#e2e8f0', lineHeight: 1.35 },
  ministry: { fontSize: '0.73rem', color: '#64748b', marginTop: '0.2rem' },
  chevron: { fontSize: '0.75rem', color: '#475569', marginTop: '2px', flexShrink: 0 },
  desc: {
    fontSize: '0.85rem', color: '#94a3b8', marginTop: '0.75rem',
    lineHeight: 1.7, borderTop: '1px solid rgba(255,255,255,0.06)',
    paddingTop: '0.65rem',
  },
};

export default function ResultsCard({ schemes }) {
  const [open, setOpen] = useState(null);

  return (
    <div style={s.wrapper}>
      <div style={s.header}>
        <div style={s.title}>🏥 Eligible Health Schemes</div>
        <span style={s.count}>{schemes.length} found</span>
      </div>

      {schemes.length === 0 ? (
        <div style={s.empty}>
          No health schemes matched your profile.<br />
          Try submitting again — the dataset may still be loading.
        </div>
      ) : (
        schemes.map((sc, i) => {
          const name     = sc.scheme_name || sc.title || `Scheme ${i + 1}`;
          const ministry = sc.ministry || sc.department || sc.implementing_agency || '';
          const desc     = sc.description || sc.details || sc.about || sc.benefits || '';
          const isOpen   = open === i;
          return (
            <div
              key={i}
              style={{ ...s.item, ...(isOpen ? s.itemOpen : {}) }}
              onClick={() => setOpen(isOpen ? null : i)}
            >
              <div style={s.topRow}>
                <div>
                  <div style={s.schemeName}>{name}</div>
                  {ministry && <div style={s.ministry}>🏛 {ministry}</div>}
                </div>
                <span style={s.chevron}>{isOpen ? '▲' : '▼'}</span>
              </div>
              {isOpen && desc && <div style={s.desc}>{desc.slice(0, 500)}</div>}
            </div>
          );
        })
      )}
    </div>
  );
}
